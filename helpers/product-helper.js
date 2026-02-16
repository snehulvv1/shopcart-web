
const db = require('../config/connection')
const collection = require('../config/collection')
const objectId = require('mongodb').ObjectId
module.exports = {
    addProducts: (product, callbackfn) => {
        console.log(product)
        db.get().collection('product').insertOne(product).then((data) => {

            callbackfn(data.insertedId)
        })
    },
    getallProducts: () => {
        return new Promise(async (resolve, reject) => {
            let product = await db.get().collection(collection.PRODUCT_COLLECTION).find().toArray()
            resolve(product)

        })



    },
    deleteProduct: (proid) => {
        return new Promise((resolve, reject) => {
            db.get().collection(collection.PRODUCT_COLLECTION).deleteOne({ _id: new objectId(proid) })
                .then((response) => {
                    resolve(response)
                })

        })

    },
    getProductDetails:(proid)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.PRODUCT_COLLECTION).findOne({_id: new objectId(proid)})
            .then((response)=>{
                resolve(response)
            })
        })
    },
    updateProduct:(proId,proDetails)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.PRODUCT_COLLECTION)
            .updateOne({_id:new objectId(proId)},{
                $set:{
                    name:proDetails.name,
                    category:proDetails.category,
                    price:proDetails.price,
                    description:proDetails.description

                }
            }).then((response)=>{
                resolve()
            })
        })
    }
      
         
}