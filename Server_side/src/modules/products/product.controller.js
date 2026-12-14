import * as service from './product.service.js'

export const create = async (req, res) => {
  const product = await service.createProduct(req.user, req.body)
  res.status(201).json({ success: true, data: { product } })
}

export const list = async (req, res) => {
  const { items, pagination } = await service.listProducts(req.validated.query)
  res.json({ success: true, data: { products: items, pagination } })
}

export const getOne = async (req, res) => {
  const product = await service.getProduct(req.params.id)
  res.json({ success: true, data: { product } })
}

export const mine = async (req, res) => {
  const products = await service.listMyProducts(req.user)
  res.json({ success: true, data: { products } })
}

export const update = async (req, res) => {
  const product = await service.updateProduct(req.user, req.params.id, req.body)
  res.json({ success: true, data: { product } })
}

export const remove = async (req, res) => {
  await service.deleteProduct(req.user, req.params.id)
  res.json({ success: true, message: 'Product deleted' })
}