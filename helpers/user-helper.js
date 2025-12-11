const db = require('../config/connection')
const collection = require('../config/collection')
const bcrypt = require('bcrypt')
const objectId = require('mongodb').ObjectId
const Razorpay = require('razorpay')

var instance = new Razorpay({
    key_id: 'rzp_test_RobBska9vZTYDq',
    key_secret: 'HyDrPB6TUwiM6suBAXO33DrG',
});
module.exports = {
    doSignup: (userData) => {
        return new Promise(async (resolve, reject) => {
            userData.password = await bcrypt.hash(userData.password, 10)
            db.get().collection(collection.USER_COLLECTION).insertOne(userData).then((res) => {
                resolve(res.insertedId)
            })

        })

    },
    doLogin: (userData) => {
        let loginStatus = false
        let response = {}
        return new Promise(async (resolve, reject) => {
            let user = await db.get().collection(collection.USER_COLLECTION).findOne({ email: userData.email })
            if (user) {
                bcrypt.compare(userData.password, user.password).then((status) => {
                    if (status) {
                        console.log("success")
                        response.user = user
                        response.status = true
                        resolve(response)
                    } else {
                        console.log("incorrect password")
                        resolve({ status: false })
                    }
                })
            } else {
                console.log("incorrect email")
                resolve({ status: false })
            }
        })
    },
    addToCart: (proId, userId) => {
        return new Promise(async (resolve, reject) => {
            let proObj = {
                item: new objectId(proId),
                quantity: 1
            }
            let userCart = await db.get().collection(collection.CART_COLLECTION).findOne({ user: new objectId(userId) })
            if (userCart) {
                let proExist = userCart.products.findIndex(product => product.item == proId)
                if (proExist != -1) {
                    db.get().collection(collection.CART_COLLECTION)
                        .updateOne({ 'products.item': new objectId(proId), user: new objectId(userId) },
                            {
                                $inc: { 'products.$.quantity': 1 }
                            }

                        ).then(() => {
                            resolve()
                        })

                } else {
                    db.get().collection(collection.CART_COLLECTION)
                        .updateOne(
                            { user: new objectId(userId) },
                            { $push: { products: proObj } }
                        ).then((response) => {
                            resolve();
                        });
                }

            } else {
                let cartObj = {
                    user: new objectId(userId),
                    products: [proObj]
                }
                db.get().collection(collection.CART_COLLECTION).insertOne(cartObj)
                    .then((response) => {
                        resolve()
                    })
            }

        })

    },
    getCartProducts: (userId) => {
        return new Promise(async (resolve, reject) => {
            let cartItems = await db.get().collection(collection.CART_COLLECTION).aggregate([
                {
                    $match: { user: new objectId(userId) }
                },
                {
                    $unwind: '$products'
                },
                {
                    $project: {
                        item: '$products.item',
                        quantity: '$products.quantity'
                    }
                },
                {
                    $lookup: {
                        from: collection.PRODUCT_COLLECTION,
                        localField: 'item',
                        foreignField: '_id',
                        as: 'product'
                    }
                },
                {
                    $project: {
                        item: 1,
                        quantity: 1,
                        product: { $arrayElemAt: ['$product', 0] }
                    }
                }


            ]).toArray()

            resolve(cartItems)
        })
    },
    getCartItemsCount: (userId) => {
        return new Promise(async (resolve, reject) => {
            let count = 0;
            let cart = await db.get().collection(collection.CART_COLLECTION).findOne({ user: new objectId(userId) })
            if (cart) {
                count = cart.products.length
            }
            resolve(count)
        })
    },
    changeProductQuantity: (details) => {
        let count = parseInt(details.count)
        return new Promise((resolve, reject) => {
            if (details.count == -1 && details.quantity == 1) {
                db.get().collection(collection.CART_COLLECTION)
                    .updateOne({ _id: new objectId(details.cart) },
                        {
                            $pull: { products: { item: new objectId(details.product) } }
                        }
                    ).then((response) => {
                        resolve({ removeProduct: true })
                    })
            } else {

                db.get().collection(collection.CART_COLLECTION)
                    .updateOne({ _id: new objectId(details.cart), 'products.item': new objectId(details.product) },
                        {
                            $inc: { 'products.$.quantity': count }
                        }

                    ).then(() => {
                        resolve(true)
                    })
            }
        })


    },
    removeCartProduct: (details) => {
        return new Promise((resolve, reject) => {
            db.get().collection(collection.CART_COLLECTION)
                .updateOne({ _id: new objectId(details.cart) },
                    {
                        $pull: { products: { item: new objectId(details.product) } }
                    }
                ).then((response) => {
                    resolve(response)
                })

        })
    },
    getTotalAmount: (userId) => {
        return new Promise(async (resolve, reject) => {
            let total = await db.get().collection(collection.CART_COLLECTION).aggregate([
                {
                    $match: { user: new objectId(userId) }
                },
                {
                    $unwind: '$products'
                },
                {
                    $project: {
                        item: '$products.item',
                        quantity: '$products.quantity'
                    }
                },
                {
                    $lookup: {
                        from: collection.PRODUCT_COLLECTION,
                        localField: 'item',
                        foreignField: '_id',
                        as: 'product'
                    }
                },
                {
                    $project: {
                        item: 1,
                        quantity: 1,
                        product: { $arrayElemAt: ['$product', 0] }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totel: {
                            $sum: {
                                $multiply: [
                                    '$quantity',
                                    { $toInt: '$product.price' }
                                ]
                            }
                        }
                    }
                }
            ]).toArray()

            resolve(total.length ? total[0].totel : 0)
        })
    },
    getcartProList: (userId) => {
        return new Promise(async (resolve, reject) => {
            let cart = await db.get().collection(collection.CART_COLLECTION).findOne({ user: new objectId(userId) })
            if (cart && cart.products) {
                resolve(cart.products)
            } else {
                resolve([])
            }
        })
    },

    orderPlace: (order, products, total) => {
        return new Promise((resolve, reject) => {
            let status = order.payment === 'COD' ? 'placed' : 'pending'
            let orderObj = {
                deliveryDetails: {
                    address: order.address,
                    mobile: order.mobile,
                    pincode: order.pincode,

                },
                user: new objectId(order.userId),
                payment: order.payment,
                products: products,
                totalAmount: total,
                date: new Date(),
                status: status
            }
            db.get().collection(collection.ORDER_COLLECTION).insertOne(orderObj)
                .then((response) => {
                    db.get().collection(collection.CART_COLLECTION).deleteOne({ user: new objectId(order.userId) })
                    resolve(response.insertedId)
                })

        })
    },
    getUserOrders: (userId) => {
        return new Promise(async (resolve, reject) => {
            let orders = await db.get().collection(collection.ORDER_COLLECTION)
                .find({ user: new objectId(userId) }).toArray()
            console.log('userhelpers', orders)
            resolve(orders)

        })

    },
    getOrderProducts: (orderId) => {
        return new Promise(async (resolve, reject) => {

            let orderItems = await db.get().collection(collection.ORDER_COLLECTION).aggregate([
                {
                    $match: { _id: new objectId(orderId) }
                },
                {
                    $unwind: '$products'
                },
                {
                    $project: {
                        item: '$products.item',
                        quantity: '$products.quantity'
                    }
                },
                {
                    $lookup: {
                        from: collection.PRODUCT_COLLECTION,
                        localField: 'item',
                        foreignField: '_id',
                        as: 'product'
                    }
                },
                {
                    $project: {
                        item: 1,
                        quantity: 1,
                        product: { $arrayElemAt: ['$product', 0] }
                    }
                }


            ]).toArray()
            resolve(orderItems)
        })
    },
    generateRazorpay: (orderId, totalAmount) => {
        return new Promise((resolve, reject) => {

            let options = {
                amount: totalAmount * 100,
                currency: "INR",
                receipt: "" + orderId
            };

            instance.orders.create(options, (err, order) => {
                if (err) {
                    console.log("Razorpay Order Error:", err);
                    reject(err);
                } else {
                    console.log("Razorpay Order Created:", order);
                    resolve(order);
                }
            });
        });
    },
    verifyPayment: (details) => {
        return new Promise((resolve, reject) => {
            const crypto = require("crypto");
            let  hmac = crypto.createHmac('sha256', 'HyDrPB6TUwiM6suBAXO33DrG');
            hmac.update(details['payment[razorpay_order_id]'] + "|" + details['payment[razorpay_payment_id]']);
            hmac = hmac.digest('hex');
            if(hmac==details['payment[razorpay_signature]']){
                resolve()
            }else{
                reject()
            }

        })
    },
    changePaymentStatus:(orderId)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.ORDER_COLLECTION)
            .updateOne({_id:new objectId(orderId)},
            {$set:{status:'Placed'}}
        ).then(()=>{
            resolve()
        })

        })
    }

}