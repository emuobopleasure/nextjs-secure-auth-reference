import { hashPassword, verifyPassword } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]"

const { connectToDatabase } = require("@/lib/db")
// const { Collection } = require("mongodb")
// const { getSession } = require("next-auth/react")

const handler = async (req, res) => {
    if (req.method !== 'PATCH') {
        return
    }


    const session = await getServerSession(req, res, authOptions)

    if (!session) {
        res.status(401).json({ message: 'Not Authenticated' })
        return
    }

    const userEmail = session.user.email
    const oldPassword = req.body.oldPassword
    const newPassword = req.body.newPassword

    const client = await connectToDatabase()

    const usersCollection = client.db().collection('users')

    const user = await usersCollection.findOne({ email: userEmail })

    if (!user) {
        res.status(404).json({ message: 'user not found!' })
        client.close()
        return
    }

    const currentPassword = user.password

    const passwordAreEqual = await verifyPassword(oldPassword, currentPassword)

    if (!passwordAreEqual) {
        res.status(403).json({ message: 'Invalid password!' })
        client.close()
        return
    }

    const hashedPassword = await hashPassword(newPassword)

    const result = await usersCollection.updateOne({ email: userEmail }, { $set: { password: hashedPassword } })
    res.status(200).json({ message: 'Pawword chamged succesfully' })
    client.close()
}


export default handler