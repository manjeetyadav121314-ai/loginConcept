const userModel = require("../models/userModel")
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')

exports.postUser = async (req, res) => {
    try {
        const { email, number, password } = req.body

        const isUserAllreadyExits = await userModel.findOne({
            $or: [
                { email },
                { number }
            ]
        })
        if (isUserAllreadyExits) {
            return res.status(409).json({
                message: "User All Ready Exits"
            })
        }

        const hash = await bcrypt.hash(password, 10)

        const posts = await userModel.create({
            email,
            number,
            password: hash
        })

        const token = jwt.sign({
            id: posts._id
        }, "40fdd1cae6f7dd0abea694c1f16abd5061c2c29cd787ed97e7075731bb4f26d4")

        res.cookie("token", token)

        res.status(201).json({
            message: 'user create successfully',
            posts:
            {
                id: posts._id,
                email: posts.email,
                number: posts.number,
                password: posts.password
            },
            token

        })

    } catch (error) {
        console.log(error)
        res.status(401).json({
            message: error.message
        })
    }
}

exports.loginUser = async (req, res) => {
    const { email, number, password } = req.body

    try {
        const user = await userModel.findOne({
            $or:
                [
                    { email },
                    { number }
                ]
        })
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid creadentials'
            })
        }
        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            })
        }

        const token = jwt.sign({
            id: user._id
        }, "40fdd1cae6f7dd0abea694c1f16abd5061c2c29cd787ed97e7075731bb4f26d4")

        res.cookie("token", token)

        return res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            user: {
                id: user._id,
                email: user.email,
                number: user.number,
            }
        })
    } catch (error) {
        console.log("login error!", error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}