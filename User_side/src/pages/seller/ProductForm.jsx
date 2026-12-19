import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { FiUploadCloud, FiX, FiBox, FiGrid, FiPlus, FiSave, FiArrowLeft, FiStar } from 'react-icons/fi'
import ErpShell from '../../components/erp/ErpShell'
import { addProduct, updateProduct } from '../../store/productSlice'
import { logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { categories } from '../../data/categories'
import { CURRENT_SELLER } from '../../config/seller'
import { WAREHOUSE_ZONES } from '../../config/erp'
import { calculateMarginPercent, formatCurrency, generateSku } from '../../utils/format'

const MAX_IMAGES = 4

const compressImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, 800 / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.72))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const products = useSelector((state) => state.products.items)
  const user = useSelector((state) => state.auth.user)
  const existing = isEdit ? products.find((p) => p.id === Number(id)) : null

  const [formData, setFormData] = useState(() => ({
    title: existing?.title || '',
    sku: existing?.sku || generateSku('GEN', Date.now()),
    brand: existing?.brand || CURRENT_SELLER,
    category: existing?.category || '',
    subcategory: existing?.subcategory || '',
    condition: existing?.condition || 'new',
    status: existing?.status || 'active',
    price: existing?.price ?? '',
    oldPrice: existing?.oldPrice ?? '',
    costPrice: existing?.costPrice ?? '',
    stock: existing?.stock ?? '',
    reorderPoint: existing?.reorderPoint ?? 6,
    warehouseBin: existing?.warehouseBin || WAREHOUSE_ZONES[0],
    warranty: existing?.warranty || '7 Days Easy Exchange',
    description: existing?.description || '',
  }))
  const [images, setImages] = useState(existing?.images || [])
  const [errors, setErrors] = useState({})

  if (isEdit && (!existing || existing.seller !== CURRENT_SELLER)) {
    return <Navigate to="/seller/dashboard" replace />
  }

  const subcategories = categories.find((c) => c.slug === formData.category)?.subcategories || []
  const marginPct = calculateMarginPercent(formData.price, formData.costPrice)
  const netProfitUnit = Math.max(0, (Number(formData.price) || 0) - (Number(formData.costPrice) || 0))
  const discountPct =
    formData.oldPrice && Number(formData.oldPrice) > Number(formData.price) && Number(formData.price) > 0
      ? Math.round((1 - Number(formData.price) / Number(formData.oldPrice)) * 100)
      : 0

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'category') {
        next.subcategory = ''
        if (!isEdit && value) next.sku = generateSku(value, Date.now())
      }
      return next
    })
    if (errors[name]) setErrors({ ...errors, [name]: '' })
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files).slice(0, MAX_IMAGES - images.length)
    const valid = files.filter((f) => f.type.startsWith('image/'))
    try {
      const compressed = await Promise.all(valid.map(compressImage))
      setImages((prev) => [...prev, ...compressed])
      setErrors((prev) => ({ ...prev, images: '' }))
    } catch {
      setErrors((prev) => ({ ...prev, images: 'One of the files could not be processed.' }))
    }
    e.target.value = ''
  }

  const removeImage = (index) => setImages(images.filter((_, i) => i !== index))

  const validate = () => {
    const err = {}
    const price = Number(formData.price)
    const oldPrice = Number(formData.oldPrice)
    const stock = Number(formData.stock)
    if (formData.title.trim().length < 5) err.title = 'Title must be at least 5 characters'
    if (!formData.category) err.category = 'Select a department'
    if (!formData.subcategory) err.subcategory = 'Select a subcategory'
    if (!formData.price || price <= 0) err.price = 'Enter a valid selling price'
    if (formData.oldPrice !== '' && oldPrice <= price) err.oldPrice = 'Compare price must exceed selling price'
    if (formData.stock === '' || !Number.isInteger(stock) || stock < 0) err.stock = 'Enter a whole number (0+)'
    if (formData.description.trim().length < 20) err.description = 'Description must be at least 20 characters'
    if (images.length === 0) err.images = 'Add at least one product image'
    return err
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      dispatch(addToast({ title: 'Please fix highlighted fields', type: 'warning' }))
      return
    }
    const price = Number(formData.price)
    const hasDiscount = formData.oldPrice !== '' && Number(formData.oldPrice) > price
    const product = {
      id: isEdit ? existing.id : Date.now(),
      sku: formData.sku.trim() || generateSku(formData.category),
      brand: formData.brand.trim() || CURRENT_SELLER,
      title: formData.title.trim(),
      price,
      oldPrice: hasDiscount ? Number(formData.oldPrice) : undefined,
      costPrice: formData.costPrice !== '' ? Number(formData.costPrice) : Math.round(price * 0.62),
      discount: hasDiscount ? discountPct : undefined,
      image: images[0],
      images,
      description: formData.description.trim(),
      stock: Number(formData.stock),
      reorderPoint: Math.max(1, Number(formData.reorderPoint) || 5),
      warehouseBin: formData.warehouseBin,
      warranty: formData.warranty.trim(),
      rating: existing?.rating ?? 0,
      reviews: existing?.reviews ?? 0,
      seller: CURRENT_SELLER,
      category: formData.category,
      subcategory: formData.subcategory,
      condition: formData.condition,
      status: formData.status,
    }

    dispatch(isEdit ? updateProduct(product) : addProduct(product))
    dispatch(
      logActivity({
        actor: user?.name || CURRENT_SELLER,
        role: user?.role || 'seller',
        module: 'Inventory',
        action: isEdit ? 'SKU Updated' : 'SKU Created',
        details: `${product.sku} (${product.title}) — ${formatCurrency(product.price)}, stock ${product.stock}`,
        severity: 'success',
      })
    )
    dispatch(addToast({ title: isEdit ? 'SKU Updated' : 'SKU Published', message: product.title, type: 'success' }))
    navigate('/seller/dashboard')
  }

  const inputClass = (field) =>
    `w-full bg-slate-50 border rounded-xl px-3.5 py-2 text-sm outline-none focus:bg-white focus:border-orange-500 transition ${
      errors[field] ? 'border-rose-400' : 'border-slate-200'
    }`

  const navGroups = [
    {
      label: 'Seller Portal',
      items: [
        { id: 'overview', label: 'Back to Dashboard', icon: FiGrid, to: '/seller/dashboard' },
        { id: 'sku-editor', label: isEdit ? 'Edit SKU' : 'New SKU', icon: isEdit ? FiBox : FiPlus },
      ],
    },
  ]

  return (
    <ErpShell
      portalName="Seller ERP"
      portalSubtitle={CURRENT_SELLER}
      navGroups={navGroups}
      activeId="sku-editor"
      pageTitle={isEdit ? `Edit SKU — ${existing.sku}` : 'Create New Product SKU'}
      pageDescription="Configure pricing, live margin calculator, inventory bin allocation, and storefront media"
      headerActions={
        <Link
          to="/seller/dashboard"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FiArrowLeft size={13} /> Dashboard
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Editor */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Core Info */}
          <section className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-900">1. General Information</h2>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Product Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Wireless ANC Studio Headphones"
                className={inputClass('title')}
              />
              {errors.title && <p className="text-rose-600 text-[11px] mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">SKU Code</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  className={`${inputClass('sku')} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Brand</label>
                <input type="text" name="brand" value={formData.brand} onChange={handleChange} className={inputClass('brand')} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Lifecycle Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className={inputClass('status')}>
                  <option value="active">Active (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
                <select name="category" value={formData.category} onChange={handleChange} className={inputClass('category')}>
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
                {errors.category && <p className="text-rose-600 text-[11px] mt-1">{errors.category}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subcategory *</label>
                <select
                  name="subcategory"
                  value={formData.subcategory}
                  onChange={handleChange}
                  disabled={!formData.category}
                  className={`${inputClass('subcategory')} disabled:opacity-60`}
                >
                  <option value="">Select subcategory</option>
                  {subcategories.map((sub) => (
                    <option key={sub.slug} value={sub.slug}>{sub.name}</option>
                  ))}
                </select>
                {errors.subcategory && <p className="text-rose-600 text-[11px] mt-1">{errors.subcategory}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Product Description *</label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Highlight specifications, build materials, warranty coverage, and included accessories..."
                className={inputClass('description')}
              />
              {errors.description && <p className="text-rose-600 text-[11px] mt-1">{errors.description}</p>}
            </div>
          </section>

          {/* Pricing & Margin */}
          <section className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-900">2. Pricing & Margin Calculator</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Selling Price (Rs.) *</label>
                <input type="number" min="0" name="price" value={formData.price} onChange={handleChange} className={inputClass('price')} />
                {errors.price && <p className="text-rose-600 text-[11px] mt-1">{errors.price}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Compare-at Price (Rs.)</label>
                <input type="number" min="0" name="oldPrice" value={formData.oldPrice} onChange={handleChange} className={inputClass('oldPrice')} />
                {errors.oldPrice && <p className="text-rose-600 text-[11px] mt-1">{errors.oldPrice}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Unit Cost / COGS (Rs.)</label>
                <input type="number" min="0" name="costPrice" value={formData.costPrice} onChange={handleChange} className={inputClass('costPrice')} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-900 text-white text-xs tabular-nums">
              <div>
                <p className="text-slate-400 text-[10px] uppercase tracking-wider">Unit Gross Profit</p>
                <p className="text-sm font-extrabold text-emerald-400 mt-0.5">{formatCurrency(netProfitUnit)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase tracking-wider">Gross Margin</p>
                <p className="text-sm font-extrabold text-white mt-0.5">{marginPct}%</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase tracking-wider">Store Discount</p>
                <p className="text-sm font-extrabold text-orange-400 mt-0.5">{discountPct > 0 ? `−${discountPct}%` : '—'}</p>
              </div>
            </div>
          </section>

          {/* Inventory & Warehouse */}
          <section className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-900">3. Warehouse & Stock Allocation</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">On-Hand Stock *</label>
                <input type="number" min="0" name="stock" value={formData.stock} onChange={handleChange} className={inputClass('stock')} />
                {errors.stock && <p className="text-rose-600 text-[11px] mt-1">{errors.stock}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Reorder Alert Point</label>
                <input type="number" min="1" name="reorderPoint" value={formData.reorderPoint} onChange={handleChange} className={inputClass('reorderPoint')} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Warehouse Zone / Bin</label>
                <select name="warehouseBin" value={formData.warehouseBin} onChange={handleChange} className={inputClass('warehouseBin')}>
                  {WAREHOUSE_ZONES.map((z) => (
                    <option key={z} value={z}>{z}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Condition</label>
                <div className="flex gap-2">
                  {['new', 'used'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, condition: val }))}
                      className={`flex-1 py-2 rounded-xl border text-xs font-semibold capitalize transition ${
                        formData.condition === val
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {val === 'used' ? 'Pre-Owned' : 'Brand New'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Warranty Policy</label>
                <input type="text" name="warranty" value={formData.warranty} onChange={handleChange} className={inputClass('warranty')} />
              </div>
            </div>
          </section>

          {/* Media Upload */}
          <section className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h2 className="text-sm font-bold text-slate-900 mb-1">4. Product Media (up to {MAX_IMAGES})</h2>
            <p className="text-xs text-slate-500 mb-4">Images are automatically compressed for fast storefront loading.</p>
            <div className="flex flex-wrap gap-3">
              {images.map((src, index) => (
                <div key={index} className="relative w-24 h-24">
                  <img src={src} alt="" className="w-full h-full object-cover rounded-xl border border-slate-200" />
                  {index === 0 && (
                    <span className="absolute bottom-0 left-0 right-0 bg-orange-600 text-white text-[10px] font-semibold text-center rounded-b-xl py-0.5">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1 shadow"
                  >
                    <FiX size={12} />
                  </button>
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl text-slate-400 cursor-pointer hover:border-orange-500 hover:text-orange-600 transition">
                  <FiUploadCloud size={22} />
                  <span className="text-[11px] font-medium mt-1">Upload</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
            {errors.images && <p className="text-rose-600 text-[11px] mt-2">{errors.images}</p>}
          </section>
        </div>

        {/* Right Sticky Live Storefront Preview & Actions */}
        <div className="lg:col-span-4 flex flex-col gap-4 h-fit lg:sticky lg:top-20">
          <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-3">
              Live Storefront Card Preview
            </p>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="relative h-44 bg-slate-100 flex items-center justify-center text-slate-300">
                {images[0] ? (
                  <img src={images[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FiBox size={32} />
                )}
                {discountPct > 0 && (
                  <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    −{discountPct}%
                  </span>
                )}
              </div>
              <div className="p-3.5">
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>{formData.brand || CURRENT_SELLER}</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                    <FiStar size={10} fill="currentColor" /> 5.0
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-900 line-clamp-2 min-h-[2rem]">
                  {formData.title || 'Your product title preview'}
                </p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(formData.price || 0)}
                  </span>
                  {discountPct > 0 && (
                    <span className="text-[11px] text-slate-400 line-through tabular-nums">
                      {formatCurrency(formData.oldPrice)}
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-mono text-slate-400 mt-1.5">{formData.sku}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col gap-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-orange-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-700 transition shadow-sm"
            >
              <FiSave size={15} />
              {isEdit ? 'Save SKU Changes' : 'Publish Product SKU'}
            </button>
            <Link
              to="/seller/dashboard"
              className="w-full text-center border border-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </ErpShell>
  )
}

export default ProductForm
