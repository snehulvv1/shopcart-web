const db = require('../config/connection')
const collection  = require('../config/collection')
const bcrypt = require('bcrypt')

module.exports={
    doSignup:(userData)=>{
        return new Promise(async(resolve,reject)=>{
            userData.password = await bcrypt.hash(userData.password,10)
            db.get().collection(collection.USER_COLLECTION).insertOne(userData).then((res)=>{
                resolve(res.insertedId)
            })
            
        })

    },
    doLogin:(userData)=>{
        let loginStatus = false
        let response ={}
        return new Promise(async (resolve,reject)=>{
            let user = await db.get().collection(collection.USER_COLLECTION).findOne({email:userData.email})
            if(user){
                bcrypt.compare(userData.password,user.password).then((status)=>{
                    if(status){
                        console.log("success")
                        response.user=user
                        response.status = true
                        resolve(response)
                    }else{
                        console.log("incorrect password")
                        resolve({status:false})
                    }
                })
            }else{
                 console.log("incorrect email")
                 resolve({status:false})
            }
        })
    }
}