import { useState, useEffect } from 'react'
import { getSupabaseClient } from '../supabaseClient'
import { Database, Plus, Save, AlertCircle, CheckCircle } from 'lucide-react'

export default function AddData() {
  const supabase = getSupabaseClient()
  const [status, setStatus] = useState({ type: '', message: '' })
  
  // States for dropdowns
  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])
  
  // Form states
  const [selectedStore, setSelectedStore] = useState('')
  const [selectedProduct, setSelectedProduct] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [unitPrice, setUnitPrice] = useState(100)

  useEffect(() => {
    fetchMasterData()
  }, [])

  const fetchMasterData = async () => {
    const { data: storeData } = await supabase.from('stores').select('*')
    if (storeData) setStores(storeData)

    const { data: productData } = await supabase.from('products').select('*')
    if (productData) setProducts(productData)
  }

  // --- バリデーション関数 ---
  const validate = () => {
    if (!selectedStore) return 'Store を選択してください。'
    if (!selectedProduct) return 'Product を選択してください。'
    const qty = parseInt(quantity, 10)
    const price = parseFloat(unitPrice)
    if (!Number.isFinite(qty) || qty < 1) return '数量は 1 以上の整数を入力してください。'
    if (!Number.isFinite(price) || price < 0) return '単価は 0 以上の数値を入力してください。'
    return null
  }

  const handleAddReceipt = async (e) => {
    e.preventDefault()

    const validationError = validate()
    if (validationError) {
      setStatus({ type: 'error', message: validationError })
      return
    }

    const qty = parseInt(quantity, 10)
    const price = parseFloat(unitPrice)
    const subtotal = qty * price

    setStatus({ type: 'info', message: 'Saving...' })
    try {
      // Insert Receipt
      const { data: receiptData, error: receiptError } = await supabase
        .from('receipts')
        .insert([{ store_id: selectedStore, total_amount: subtotal, purchased_at: new Date().toISOString() }])
        .select()
        .single()

      if (receiptError) throw receiptError

      // Insert Detail
      const { error: detailError } = await supabase
        .from('receipt_details')
        .insert([{
          receipt_id: receiptData.receipt_id,
          product_id: selectedProduct,
          quantity: qty,
          unit_price: price,
          subtotal: subtotal
        }])

      if (detailError) throw detailError

      setStatus({ type: 'success', message: 'Test receipt added successfully!' })
      setQuantity(1)
    } catch (error) {
      // エラーオブジェクト全体をコンソールに出さず、メッセージのみ表示
      setStatus({ type: 'error', message: `Error: ${error.message}` })
    }
  }

  return (
    <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="flex items-center gap-2 mb-4">
        <Database className="text-accent" />
        Add Test Receipt
      </h2>
      <p className="text-muted mb-4">
        Create a test receipt entry. Make sure you have at least one Store and Product in your Supabase database beforehand.
      </p>

      <form onSubmit={handleAddReceipt}>
        <label>Store</label>
        <select value={selectedStore} onChange={e => setSelectedStore(e.target.value)} required>
          <option value="">-- Select a Store --</option>
          {stores.map(s => (
            <option key={s.store_id} value={s.store_id}>{s.store_name}</option>
          ))}
        </select>

        <label>Product</label>
        <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} required>
          <option value="">-- Select a Product --</option>
          {products.map(p => (
            <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
          ))}
        </select>

        <div className="flex gap-2">
          <div style={{ flex: 1 }}>
            <label>Quantity</label>
            <input 
              type="number" 
              min="1" 
              value={quantity} 
              onChange={e => setQuantity(e.target.value)} 
              required 
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Unit Price (JPY)</label>
            <input 
              type="number" 
              min="0" 
              value={unitPrice} 
              onChange={e => setUnitPrice(e.target.value)} 
              required 
            />
          </div>
        </div>

        <button type="submit" style={{ width: '100%' }}>
          <Save size={18} /> Save Receipt
        </button>
      </form>

      {status.message && (
        <div className={`mt-4 flex items-center gap-2 ${status.type === 'error' ? 'text-danger' : status.type === 'success' ? 'text-success' : 'text-muted'}`}>
          {status.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
          {status.message}
        </div>
      )}
    </div>
  )
}
