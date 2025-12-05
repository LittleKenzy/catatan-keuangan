import { useState, useEffect } from 'react';
import { Trash2, Plus, Calendar, DollarSign, User, TrendingUp } from 'lucide-react';

interface Transaction {
  id: string;
  name: string;
  amount: number;
  paid: number;
  change: number;
  remaining: number;
  date: string;
  time: string;
  status: 'lunas' | 'kurang';
}

export default function SalesTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [paid, setPaid] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = () => {
    const txns: Transaction[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('txn:')) {
        const item = localStorage.getItem(key);
        if (item) {
          txns.push(JSON.parse(item));
        }
      }
    }
    txns.sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());
    setTransactions(txns);
  };

  const addTransaction = () => {
    if (!name.trim() || !amount || parseFloat(amount) <= 0) return;

    const totalAmount = parseFloat(amount);
    const paidAmount = paid ? parseFloat(paid) : 0;
    const changeAmount = paidAmount > totalAmount ? paidAmount - totalAmount : 0;
    const remainingAmount = paidAmount < totalAmount ? totalAmount - paidAmount : 0;

    const newTxn: Transaction = {
      id: Date.now().toString(),
      name: name.trim(),
      amount: totalAmount,
      paid: paidAmount,
      change: changeAmount,
      remaining: remainingAmount,
      status: remainingAmount > 0 ? 'kurang' : 'lunas',
      date: selectedDate,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    localStorage.setItem(`txn:${newTxn.id}`, JSON.stringify(newTxn));
    setTransactions([newTxn, ...transactions]);
    setName('');
    setAmount('');
    setPaid('');
  };

  const deleteTransaction = (id: string) => {
    localStorage.removeItem(`txn:${id}`);
    setTransactions(transactions.filter(t => t.id !== id));
  };


  const getFilteredTransactions = () => {
    return transactions.filter(t => t.date === selectedDate);
  };

  const getTotalByDate = (date: string) => {
    return transactions
      .filter(t => t.date === date)
      .reduce((sum, t) => sum + t.paid, 0);
  };

  const getTotalRemainingByDate = (date: string) => {
    return transactions
      .filter(t => t.date === date)
      .reduce((sum, t) => sum + t.remaining, 0);
  };

  const filteredTxns = getFilteredTransactions();
  const totalToday = getTotalByDate(selectedDate);
  const totalRemainingToday = getTotalRemainingByDate(selectedDate);
  const totalAllTime = transactions.reduce((sum, t) => sum + t.paid, 0);

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-slate-800 rounded-2xl p-6 mb-6 border border-slate-700 shadow-2xl">
          <h1 className="text-3xl font-bold text-white mb-2">Catatan Penjualan</h1>
          <p className="text-slate-400">Kelola transaksi harian dengan mudah</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-emerald-600 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm mb-1">Uang Masuk Hari Ini</p>
                <p className="text-white text-2xl font-bold">{formatCurrency(totalToday)}</p>
              </div>
              <DollarSign className="text-emerald-200 w-12 h-12" />
            </div>
          </div>
          <div className="bg-red-600 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">Kurang Bayar Hari Ini</p>
                <p className="text-white text-2xl font-bold">{formatCurrency(totalRemainingToday)}</p>
              </div>
              <DollarSign className="text-red-200 w-12 h-12" />
            </div>
          </div>
          <div className="bg-blue-600 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Total Keseluruhan</p>
                <p className="text-white text-2xl font-bold">{formatCurrency(totalAllTime)}</p>
              </div>
              <TrendingUp className="text-blue-200 w-12 h-12" />
            </div>
          </div>
        </div>

        {/* Input Form */}
        <div className="bg-slate-800 rounded-2xl p-6 mb-6 border border-slate-700 shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-4">Tambah Transaksi Baru</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 text-sm mb-2">Tanggal</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 text-slate-500 w-5 h-5" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-slate-700 text-white rounded-lg pl-11 pr-4 py-3 border border-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Nama Pembeli</label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-slate-500 w-5 h-5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTransaction()}
                  placeholder="Masukkan nama pembeli"
                  className="w-full bg-slate-700 text-white rounded-lg pl-11 pr-4 py-3 border border-slate-600 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Jumlah Harga (Rp)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 text-slate-500 w-5 h-5" />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTransaction()}
                  placeholder="Masukkan jumlah harga"
                  className="w-full bg-slate-700 text-white rounded-lg pl-11 pr-4 py-3 border border-slate-600 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Uang Dibayar (Rp)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 text-slate-500 w-5 h-5" />
                <input
                  type="number"
                  value={paid}
                  onChange={(e) => setPaid(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTransaction()}
                  placeholder="Masukkan uang yang dibayar"
                  className="w-full bg-slate-700 text-white rounded-lg pl-11 pr-4 py-3 border border-slate-600 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                />
              </div>
              {amount && paid && (
                <div className="mt-2 p-3 bg-slate-900 rounded-lg border border-slate-600">
                  {parseFloat(paid) > parseFloat(amount) && (
                    <p className="text-emerald-400 text-sm">
                      Kembalian: <span className="font-bold">{formatCurrency(parseFloat(paid) - parseFloat(amount))}</span>
                    </p>
                  )}
                  {parseFloat(paid) < parseFloat(amount) && (
                    <p className="text-red-400 text-sm">
                      Kurang: <span className="font-bold">{formatCurrency(parseFloat(amount) - parseFloat(paid))}</span>
                    </p>
                  )}
                  {parseFloat(paid) === parseFloat(amount) && (
                    <p className="text-blue-400 text-sm font-bold">Uang pas!</p>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={addTransaction}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Tambah Transaksi
            </button>
          </div>
        </div>

        {/* Transaction List */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-4">
            Transaksi Tanggal {new Date(selectedDate).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </h2>
          {filteredTxns.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400 text-lg">Belum ada transaksi hari ini</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTxns.map((txn) => (
                <div
                  key={txn.id}
                  className="bg-slate-700 rounded-lg p-4 border border-slate-600 hover:bg-slate-600 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold text-lg">{txn.name}</h3>
                        {txn.status === 'kurang' ? (
                          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                            Kurang Bayar
                          </span>
                        ) : (
                          <span className="bg-emerald-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                            Lunas
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-sm">{txn.time}</p>
                    </div>
                    <button
                      onClick={() => deleteTransaction(txn.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/30 p-2 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-800 rounded p-2">
                      <p className="text-slate-400 mb-1">Total Harga</p>
                      <p className="text-white font-bold">{formatCurrency(txn.amount)}</p>
                    </div>
                    <div className="bg-slate-800 rounded p-2">
                      <p className="text-slate-400 mb-1">Dibayar</p>
                      <p className="text-white font-bold">{formatCurrency(txn.paid)}</p>
                    </div>
                    {txn.change > 0 && (
                      <div className="bg-emerald-900/30 rounded p-2 border border-emerald-600">
                        <p className="text-emerald-400 mb-1">Kembalian</p>
                        <p className="text-emerald-300 font-bold">{formatCurrency(txn.change)}</p>
                      </div>
                    )}
                    {txn.remaining > 0 && (
                      <div className="bg-red-900/30 rounded p-2 border border-red-600">
                        <p className="text-red-400 mb-1">Kurang</p>
                        <p className="text-red-300 font-bold">{formatCurrency(txn.remaining)}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}