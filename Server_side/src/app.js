import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import pinoHttp from 'pino-http'
import { env } from './config/env.js'
import { logger } from './config/logger.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import authRoutes from './modules/auth/auth.routes.js'
import userRoutes from './modules/users/user.routes.js'
import productRoutes from './modules/products/product.routes.js'
import orderRoutes from './modules/orders/order.routes.js'

const app = express()


if (env.NODE_ENV === 'production') app.set('trust proxy', 1)

app.use(helmet())
app.use(cors({ origin: env.CLIENT_URL, credentials: true }))
app.use(pinoHttp({ logger }))
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())
app.use('/api/v1/orders', orderRoutes)

app.get('/api/v1/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    uptime: process.uptime(),
    database: dbReady ? 'connected' : 'disconnected',
  })
})
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/products', productRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/orders', orderRoutes)
app.use(notFound)
app.use(errorHandler)

export default app