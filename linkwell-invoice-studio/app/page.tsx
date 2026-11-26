'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eye, FileText, RotateCcw, ShieldCheck, Smartphone, Instagram, Camera, Check, ChevronDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

type Invoice = {
  invoiceNo: string; issueDate: string; customer: string; customerPhone: string;
  product: string; specs: string; serial: string; quantity: number; unitPrice: string;
  payment: 'Paid' | 'Part-paid' | 'Unpaid'; amountReceived: string; warrantyMonths: number;
};
type SavedInvoice = { id: string; savedAt: string; data: Invoice };
const HISTORY_KEY = 'linkwell-invoice-history-v1';
const today = new Date();
const dateInput = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const initial: Invoice = {
  invoiceNo: 'INV-0001', issueDate: dateInput(today), customer: 'SamSam', customerPhone: '08026301960',
  product: 'Apple MacBook Air (2020)', specs: 'M1 chip, 8GB RAM, 256GB SSD', serial: 'FVFHGB4NQ6L7',
  quantity: 1, unitPrice: '690000', payment: 'Paid', amountReceived: '', warrantyMonths: 6,
};
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 }).format(Number.isFinite(value) ? value : 0);
const prettyDate = (value: string) => value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
const warrantyEnd = (date: string, months: number) => {
  if (!date) return '—';
  const d = new Date(`${date}T12:00:00`); d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export default function Home() {
  const [data, setData] = useState<Invoice>(initial);
  const [showPreview, setShowPreview] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<SavedInvoice[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SavedInvoice[];
        setHistory(parsed);
        const highest = parsed.reduce((max, item) => { const match = item.data.invoiceNo.match(/(\d+)$/); return match ? Math.max(max, Number(match[1])) : max; }, 0);
        setData(current => ({ ...current, invoiceNo: `INV-${String(highest + 1).padStart(4, '0')}` }));
      }
    } catch (error) { console.warn('Could not read saved invoices:', error); }
    setHistoryReady(true);
  }, []);
  useEffect(() => {
    if (historyReady) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch (error) { console.warn('Could not persist invoice history:', error); } }
  }, [history, historyReady]);
  const total = useMemo(() => Math.max(0, Number(data.unitPrice) || 0) * Math.max(0, Number(data.quantity) || 0), [data.unitPrice, data.quantity]);
  const paid = data.payment === 'Paid' ? total : data.payment === 'Part-paid' ? Math.min(total, Math.max(0, Number(data.amountReceived) || 0)) : 0;
  const balance = Math.max(0, total - paid);
  const update = <K extends keyof Invoice>(key: K, value: Invoice[K]) => setData(old => ({ ...old, [key]: value }));
  const nextInvoiceNumber = () => {
    const highest = history.reduce((max, item) => {
      const match = item.data.invoiceNo.match(/(\d+)$/);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return `INV-${String(highest + 1).padStart(4, '0')}`;
  };
  const reset = () => setData({ ...initial, invoiceNo: nextInvoiceNumber(), customer: '', customerPhone: '', product: '', specs: '', serial: '', quantity: 1, unitPrice: '', payment: 'Paid', amountReceived: '', issueDate: dateInput(new Date()) });
  const saveInvoice = () => {
    const snapshot: SavedInvoice = { id: data.invoiceNo.trim() || `invoice-${Date.now()}`, savedAt: new Date().toISOString(), data: { ...data } };
    setSaving(true);
    setHistory(old => [snapshot, ...old.filter(item => item.data.invoiceNo !== data.invoiceNo)].slice(0, 100));
    setTimeout(() => setSaving(false), 350);
  };
  const loadInvoice = (item: SavedInvoice) => setData({ ...item.data });
  const deleteInvoice = (id: string) => setHistory(old => old.filter(item => item.id !== id));

  const exportPDF = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(previewRef.current, { scale: 2, backgroundColor: '#f4f1e9', useCORS: true, logging: false });
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const pageWidth = 210; const pageHeight = 297;
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const width = canvas.width * ratio; const height = canvas.height * ratio;
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.96), 'JPEG', (pageWidth-width)/2, (pageHeight-height)/2, width, height, undefined, 'FAST');
      pdf.save(`${data.invoiceNo || 'Linkwell-Invoice'}.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('The PDF could not be generated. Please try again or use your browser’s Print option.');
    } finally { setExporting(false); }
  };

  const specs = data.specs.split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
  return <main className="app-shell">
    <header className="topbar">
      <div className="brand-lockup"><div className="brand-mark">L<span>.</span></div><div><strong>LINKWELL <em>GADGETS</em></strong><small>INVOICE STUDIO</small></div></div>
      <div className="top-actions"><span className="secure"><ShieldCheck size={15}/> Your invoice workspace</span><button className="reset-btn" onClick={reset}><RotateCcw size={15}/> Reset form</button></div>
    </header>

    <section className="intro"><div><div className="eyebrow">SALES DOCUMENT GENERATOR</div><h1>Make every sale<br/><span>look official.</span></h1><p>Enter the sale details once. Your branded invoice and warranty receipt update instantly, ready to download and send.</p></div><div className="intro-stats"><div><FileText size={18}/><b>01</b><small>Fill in details</small></div><div><Eye size={18}/><b>02</b><small>Review invoice</small></div><div><Download size={18}/><b>03</b><small>Export PDF</small></div></div></section>

    <div className="workspace">
      <section className="form-panel">
        <div className="panel-heading"><div><span className="eyebrow">INVOICE DETAILS</span><h2>Build an invoice</h2></div><span className="live-pill"><i/> LIVE</span></div>
        <div className="form-section"><div className="section-title"><span>01</span><div><b>Customer & transaction</b><small>Who made the purchase?</small></div></div>
          <div className="field-grid two"><Field label="Invoice number"><input value={data.invoiceNo} onChange={e=>update('invoiceNo',e.target.value)} placeholder="INV-0001"/></Field><Field label="Date issued"><input type="date" value={data.issueDate} onChange={e=>update('issueDate',e.target.value)}/></Field></div>
          <div className="field-grid two"><Field label="Customer name"><input value={data.customer} onChange={e=>update('customer',e.target.value)} placeholder="Customer's full name"/></Field><Field label="Customer phone"><input value={data.customerPhone} onChange={e=>update('customerPhone',e.target.value)} placeholder="080..." inputMode="tel"/></Field></div>
          <div className="field-grid two"><Field label="Payment status"><div className="select-wrap"><select value={data.payment} onChange={e=>update('payment',e.target.value as Invoice['payment'])}><option>Paid</option><option>Part-paid</option><option>Unpaid</option></select><ChevronDown size={15}/></div></Field><Field label="Warranty period"><div className="select-wrap"><select value={data.warrantyMonths} onChange={e=>update('warrantyMonths',Number(e.target.value))}>{[0,1,3,6,9,12,18,24].map(n=><option key={n} value={n}>{n===0?'No warranty':`${n} months`}</option>)}</select><ChevronDown size={15}/></div></Field></div>{data.payment === 'Part-paid' && <Field label="Amount received (₦)" hint="Enter the actual amount received so the balance due is accurate."><input type="number" min="0" max={total} value={data.amountReceived} onChange={e=>update('amountReceived',e.target.value)} placeholder="Amount received"/></Field>}
        </div>
        <div className="form-section"><div className="section-title"><span>02</span><div><b>Product information</b><small>What did the customer buy?</small></div></div>
          <Field label="Product name"><input value={data.product} onChange={e=>update('product',e.target.value)} placeholder="e.g. Apple MacBook Air (2020)"/></Field>
          <Field label="Specifications" hint="Separate each specification with a comma."><input value={data.specs} onChange={e=>update('specs',e.target.value)} placeholder="e.g. M1 chip, 8GB RAM, 256GB SSD"/></Field>
          <Field label="Serial number / IMEI"><input value={data.serial} onChange={e=>update('serial',e.target.value)} placeholder="Enter device serial number"/></Field>
          <div className="field-grid three"><Field label="Quantity"><input type="number" min="1" step="1" value={data.quantity} onChange={e=>update('quantity',Math.max(1,Number(e.target.value)||1))}/></Field><Field label="Unit price (₦)"><input type="number" min="0" value={data.unitPrice} onChange={e=>update('unitPrice',e.target.value)} placeholder="0"/></Field><div className="amount-field"><span>LINE TOTAL</span><b>{money(total)}</b></div></div>
        </div>
        <div className="form-section business-note"><div className="section-title"><span>03</span><div><b>Business details</b><small>Your saved brand details appear on every invoice.</small></div></div><div className="business-saved"><div className="mini-logo">L</div><div><b>Linkwell Gadgets</b><p>1st Floor Taiyelolu Tower, 2A Olaide Tomori St,<br/>Ikeja, Lagos</p><small>07058467011 · @Linkwell_Gadgets</small></div><Check size={17}/></div></div>
        <div className="action-buttons"><button className="save-btn" onClick={saveInvoice} disabled={!historyReady || saving}>{saving ? 'Saved' : 'Save invoice'}</button><button className="download-btn" onClick={exportPDF} disabled={exporting}>{exporting ? <span className="spinner"/> : <Download size={18}/>} {exporting ? 'Preparing your PDF…' : 'Download invoice PDF'}</button></div>
        <p className="history-caption">Saved invoices are stored on this device only.</p>
        <div className="history-panel"><div className="history-heading"><b>Recent invoices</b><span>{history.length} / 100 saved</span></div>{history.length ? history.slice(0, 8).map(item => <div className="history-item" key={item.id}><button className="history-load" onClick={() => loadInvoice(item)}><b>{item.data.invoiceNo || 'Untitled invoice'}</b><span>{item.data.customer || 'No customer'} · {prettyDate(item.data.issueDate)}</span></button><strong>{money((Number(item.data.unitPrice) || 0) * (Number(item.data.quantity) || 0))}</strong><button className="history-delete" aria-label={`Delete ${item.data.invoiceNo}`} onClick={() => deleteInvoice(item.id)}>×</button></div>) : <p className="empty-history">No saved invoices yet. Save an invoice to build your local history.</p>}</div>
        <p className="privacy-note"><ShieldCheck size={13}/> Your entries stay in this browser session. Nothing is uploaded.</p>
      </section>

      <section className="preview-panel">
        <div className="preview-toolbar"><div><span className="eyebrow">DOCUMENT PREVIEW</span><h2>Live preview</h2></div><button className="preview-toggle" onClick={()=>setShowPreview(v=>!v)}><Eye size={15}/>{showPreview?'Hide preview':'Show preview'}</button></div>
        {showPreview ? <div className="paper-wrap"><div className="invoice-paper" ref={previewRef}>
          <aside className="invoice-sidebar"><div className="invoice-logo">L<span>•</span></div><div className="invoice-brand">LINKWELL<br/><em>GADGETS</em></div><p className="tagline">Smarter Tech, Better Life</p><div className="side-rule"/>
            <div className="side-item"><label>INVOICE NO.</label><b>{data.invoiceNo || '—'}</b></div><div className="side-item"><label>DATE ISSUED</label><b>{prettyDate(data.issueDate)}</b></div><div className="side-item"><label>BILLED TO</label><b>{data.customer || 'Customer name'}</b><span>{data.customerPhone || 'Phone number'}</span></div>
            <div className="side-item from"><label>FROM</label><b>Linkwell Gadgets</b><span>1st Floor Taiyelolu Tower,<br/>2A Olaide Tomori St,<br/>Ikeja, Lagos</span></div><div className="side-item"><label>PAYMENT</label><strong className={`payment-tag ${data.payment.toLowerCase().replace('-','')}`}>{data.payment.toUpperCase()}</strong></div>
            <div className="warranty-seal"><b>{data.warrantyMonths || '—'}</b><small>MONTHS</small></div><div className="side-warranty"><b>WARRANTY INCLUDED</b><span>{data.warrantyMonths ? <>Valid until <em>{warrantyEnd(data.issueDate,data.warrantyMonths)}</em></> : 'No warranty included'}</span></div>
          </aside>
          <article className="invoice-main"><div className="invoice-heading"><h2>INVOICE<span>.</span></h2><p>Payment receipt&nbsp; · &nbsp;Thank you for choosing Linkwell Gadgets.</p></div>
            <div className="product-card"><div className="product-top"><div><label>ITEM PURCHASED</label><h3>{data.product || 'Product name'}</h3></div><div className={`paid-stamp ${data.payment.toLowerCase().replace('-','')}`}><b>{data.payment === 'Paid' ? 'PAID' : data.payment === 'Part-paid' ? 'PART PAID' : 'UNPAID'}</b><small>{data.payment === 'Paid' ? 'RECEIVED IN FULL' : data.payment === 'Part-paid' ? 'PAYMENT RECEIVED' : 'PAYMENT PENDING'}</small></div></div>
              <div className="spec-tags">{specs.length ? specs.map((s,i)=><span key={`${s}-${i}`}>{s}</span>) : <span>Product specifications</span>}</div><div className="serial-row"><label>SERIAL NO.</label><b>{data.serial || 'NOT PROVIDED'}</b></div>
              <div className="totals-row"><div><label>QTY</label><b>{data.quantity}</b></div><div><label>UNIT PRICE</label><b>{money(Number(data.unitPrice)||0)}</b></div><div><label>AMOUNT</label><b>{money(total)}</b></div></div>
            </div>
            <div className="summary-row"><div className="summary-lines"><div><span>Subtotal</span><b>{money(total)}</b></div><div><span>Balance due</span><b>{money(balance)}</b></div></div><div className="total-box"><label>{data.payment === 'Paid' ? 'TOTAL PAID' : 'AMOUNT RECEIVED'}</label><b>{money(paid)}</b></div></div>
            <div className="warranty-card"><div className="warranty-title"><span><ShieldCheck size={19}/></span><b>{data.warrantyMonths ? `Warranty Notice: ${data.warrantyMonths} Months` : 'Warranty Notice: No Warranty'}</b></div><div className="warranty-track"><i/><b>{data.warrantyMonths ? `${data.warrantyMonths} MONTHS COVER` : 'NO COVER'}</b><i/></div><div className="warranty-dates"><div><label>PURCHASE</label><b>{prettyDate(data.issueDate)}</b></div><div><label>WARRANTY ENDS</label><b>{data.warrantyMonths ? warrantyEnd(data.issueDate,data.warrantyMonths) : '—'}</b></div></div><div className="warranty-columns"><div><label>COVERED</label><p>Hardware and manufacturing defects under normal use.</p></div><div><label>NOT COVERED</label><p>Physical or liquid damage, unauthorised repairs, loss or theft.</p></div><div><label>TO CLAIM</label><p>Bring the device and this invoice to our Ikeja store.</p></div></div></div>
            <div className="keep-note"><b>Keep this invoice safe.</b><span>It is your proof of purchase and your warranty record for the serial number above.</span></div>
            <footer className="invoice-footer"><div><b>Linkwell Gadgets</b><span>Phone: 07058467011</span><span>Instagram: Linkwell_Gadgets&nbsp; | &nbsp;TikTok: @Linkwell_gadgets</span><span>Snapchat: linkwellgadgets</span></div><small>SMARTER TECH,<br/>BETTER LIFE</small></footer>
          </article>
        </div></div> : <div className="preview-hidden"><Eye size={28}/><b>Preview hidden</b><span>Your invoice is still updating. Show the preview to review it before downloading.</span></div>}
        <div className="preview-foot"><span><i/> Updates as you type</span><span>A4 · PDF export</span></div>
      </section>
    </div>
    <footer className="site-footer"><span>© {new Date().getFullYear()} Linkwell Gadgets</span><span>BUILT FOR BETTER BUSINESS.</span></footer>
  </main>;
}
