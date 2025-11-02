
const db = require('../config/connection')
const collection  = require('../config/collection')
module.exports={
    addProducts:(product,callbackfn)=>{
        console.log(product)
        db.get().collection('product').insertOne(product).then((data)=>{
            
            callbackfn(data.insertedId)
        })
    },
    getallProducts:()=>{
        return new Promise (async (resolve,reject)=>{
            let product = await db.get().collection(collection.PRODUCT_COLLECTION).find().toArray()
            resolve(product)

        })
            

        
    }
}