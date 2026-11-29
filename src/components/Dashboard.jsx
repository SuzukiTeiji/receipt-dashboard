import { useState, useEffect } from 'react'
import { getSupabaseClient } from '../supabaseClient'
import { Calendar, Store, CreditCard, ChevronRight, X, Loader } from 'lucide-react'

export default function Dashboard() {
  const [receipts, setReceipts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [details, setDetails] = useState([])
  const [detailsLoading, setDetailsLoading] = useState(false)

  const supabase = getSupabaseClient()

  useEffect(() => {
    fetchReceipts()
  }, [])

  const fetchReceipts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('receipts')
      .select('*, stores(store_name)')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching receipts:', error.message)
    } else {
      setReceipts(data || [])
    }
    setLoading(false)
  }

  const handleReceiptClick = async (receipt) => {
    setSelectedReceipt(receipt)
    setDetailsLoading(true)
    const { data, error } = await supabase
      .from('receipt_details')
      .select('*, products(product_name, product_categories(category_name))')
      .eq('receipt_id', receipt.receipt_id)
    
    if (error) {
      console.error('Error fetching details:', error.message)
    } else {
      setDetails(data || [])
    }
    setDetailsLoading(false)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount)
  }

  return (
    <div className="glass-panel">
      <h2 className="flex items-center gap-2 mb-4">
        <Store className="text-accent" />
        Receipt History
      </h2>
      
      {loading ? (
        <div className="flex items-center gap-2 text-muted">
          <Loader className="animate-spin" size={18} /> Loading...
        </div>
      ) : receipts.length === 0 ? (
        <p className="text-muted">No receipts found. Go to Add Data to create some.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Store</th>
                <th className="text-right">Total Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {receipts.map(receipt => (
                <tr key={receipt.receipt_id} onClick={() => handleReceiptClick(receipt)}>
                  <td>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-muted" />
                      {new Date(receipt.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td>{receipt.stores?.store_name || 'Unknown Store'}</td>
                  <td className="text-right font-medium">
                    {formatCurrency(receipt.total_amount)}
                  </td>
                  <td className="text-right text-muted">
                    <ChevronRight size={18} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedReceipt && (
        <div className="modal-overlay" onClick={() => setSelectedReceipt(null)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                Receipt Details
                <div className="text-muted" style={{ fontSize: '0.875rem', marginTop: '4px', fontWeight: 'normal' }}>
                  {selectedReceipt.stores?.store_name} • {new Date(selectedReceipt.created_at).toLocaleString()}
                </div>
              </h3>
              <button className="modal-close" onClick={() => setSelectedReceipt(null)}>
                <X size={24} />
              </button>
            </div>
            
            {detailsLoading ? (
              <p className="text-muted">Loading details...</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Unit Price</th>
                    <th className="text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {details.map(item => (
                    <tr key={item.detail_id}>
                      <td>{item.products?.product_name || 'Unknown Item'}</td>
                      <td>
                        <span style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>
                          {item.products?.product_categories?.category_name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="text-right">{item.quantity}</td>
                      <td className="text-right">{formatCurrency(item.unit_price)}</td>
                      <td className="text-right">{formatCurrency(item.quantity * item.unit_price)}</td>
                    </tr>
                  ))}
                  <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                    <td colSpan="4" className="text-right font-bold" style={{ borderBottom: 'none' }}>Total:</td>
                    <td className="text-right font-bold text-accent" style={{ borderBottom: 'none', fontSize: '1.125rem' }}>
                      {formatCurrency(selectedReceipt.total_amount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
