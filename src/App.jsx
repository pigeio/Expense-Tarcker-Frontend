import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Wallet, Home, PieChart, User, Plus, 
  ScanLine, Send, CreditCard, ShoppingBag, 
  Car, Utensils, Zap, Activity, X, Camera 
} from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

// 👇 YOUR LIVE RENDER URL
const API_URL = "https://expense-tracker-phh4.onrender.com";

// --- MOCK DATA FOR CHART (Visual only) ---
const chartData = [
  { day: 'Mon', amount: 120 },
  { day: 'Tue', amount: 200 },
  { day: 'Wed', amount: 150 },
  { day: 'Thu', amount: 300 }, // Peak
  { day: 'Fri', amount: 250 },
  { day: 'Sat', amount: 180 },
  { day: 'Sun', amount: 100 },
];

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [activeTab, setActiveTab] = useState('home'); // home, scan, analytics
  const [showAddModal, setShowAddModal] = useState(false);

  // Auth States
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Data States
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  // --- HELPER: Get Icon by Category ---
  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'Groceries': return <ShoppingBag size={20} className="text-brand-purple" />;
      case 'Leisure': return <CreditCard size={20} className="text-brand-blue" />;
      case 'Electronics': return <Zap size={20} className="text-yellow-400" />;
      case 'Utilities': return <Activity size={20} className="text-green-400" />;
      case 'Car': return <Car size={20} className="text-red-400" />;
      case 'Dinner': return <Utensils size={20} className="text-orange-400" />;
      default: return <ShoppingBag size={20} className="text-gray-400" />;
    }
  };

  // --- AUTHENTICATION ---
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLoginMode ? "/api/login" : "/api/register";
    try {
      const res = await axios.post(`${API_URL}${endpoint}`, { username, password });
      if (isLoginMode) {
        const newToken = res.data.token;
        setToken(newToken);
        localStorage.setItem("token", newToken);
        fetchExpenses(newToken);
      } else {
        alert("Registration Successful! Please Log In.");
        setIsLoginMode(true);
      }
    } catch (err) {
      alert("Action Failed. Check credentials.");
    }
  };

  // --- DATA FETCHING ---
  const fetchExpenses = async (authToken) => {
    const t = authToken || token;
    if (!t) return;
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/expenses`, {
        headers: { Authorization: `Bearer ${t}` }
      });
      // Sort by newest first
      setExpenses(res.data.data.reverse());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/expenses`, 
        { title, amount: parseFloat(amount), category }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      setAmount("");
      setShowAddModal(false);
      fetchExpenses(); 
    } catch (err) {
      alert("Failed to add expense");
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem("token");
    setExpenses([]);
  };

  useEffect(() => {
    if (token) fetchExpenses();
  }, [token]);

  // --- LOGIN SCREEN (Dark Mode) ---
  if (!token) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center p-6 text-white">
        <div className="w-full max-w-sm">
          <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-brand-blue to-brand-purple bg-clip-text text-transparent">
              Wallencia
            </h1>
            <p className="text-gray-400">Finance Management</p>
          </div>
          
          <div className="bg-dark-card p-8 rounded-3xl shadow-2xl border border-white/5">
            <h2 className="text-2xl font-semibold mb-6">{isLoginMode ? "Welcome Back" : "Create Account"}</h2>
            <form onSubmit={handleAuth} className="space-y-4">
              <input 
                className="w-full bg-dark-bg border border-white/10 rounded-xl p-4 text-white focus:border-brand-blue outline-none transition"
                placeholder="Username" 
                value={username}
                onChange={e => setUsername(e.target.value)} 
              />
              <input 
                className="w-full bg-dark-bg border border-white/10 rounded-xl p-4 text-white focus:border-brand-blue outline-none transition"
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={e => setPassword(e.target.value)} 
              />
              <button className="w-full bg-gradient-to-r from-brand-blue to-brand-purple py-4 rounded-xl font-bold text-white shadow-lg shadow-brand-purple/30">
                {isLoginMode ? "Log In" : "Sign Up"}
              </button>
            </form>
            <button 
              onClick={() => setIsLoginMode(!isLoginMode)}
              className="mt-6 w-full text-center text-gray-400 text-sm hover:text-white"
            >
              {isLoginMode ? "Create an account" : "Have an account? Login"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN APP ---
  return (
    <div className="min-h-screen bg-dark-bg text-white font-sans flex justify-center">
      
      {/* Mobile Container constraint */}
      <div className="w-full max-w-md bg-dark-bg min-h-screen relative flex flex-col">
        
        {/* --- HOME TAB --- */}
        {activeTab === 'home' && (
          <div className="flex-1 p-6 overflow-y-auto pb-24">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl font-bold">Wallencia</h1>
              <button onClick={() => setShowAddModal(true)} className="bg-dark-card p-2 rounded-full border border-white/10">
                <Plus size={24} className="text-brand-blue" />
              </button>
            </div>

            {/* Credit Card */}
            <div className="relative w-full h-56 rounded-3xl p-6 bg-gradient-to-br from-[#2b32b2] to-[#1488cc] shadow-2xl mb-8 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white/70 text-sm">Total Balance</p>
                    <h2 className="text-3xl font-bold mt-1">₹{expenses.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h2>
                  </div>
                  <span className="font-bold italic">VISA</span>
                </div>
                <div>
                  <p className="text-white/70 text-xs mb-1">Card Holder</p>
                  <div className="flex justify-between items-center">
                    <p className="font-medium tracking-wide">RAJAN KUMAR</p>
                    <p className="text-sm">**** 2003</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-8">
              <button className="flex-1 bg-white text-dark-bg py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg">
                <ScanLine size={20} /> Pay
              </button>
              <button className="flex-1 bg-dark-card border border-white/10 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2">
                <Send size={20} /> Transfer
              </button>
            </div>

            {/* Transactions */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <h3 className="text-lg font-bold">Transactions</h3>
                <button className="text-sm text-gray-400">See all</button>
              </div>
              <div className="space-y-4">
                {loading ? <p className="text-center text-gray-500">Loading...</p> : expenses.map(e => (
                  <div key={e.ID} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-dark-card flex items-center justify-center border border-white/5">
                        {getCategoryIcon(e.category)}
                      </div>
                      <div>
                        <p className="font-bold">{e.title}</p>
                        <p className="text-xs text-gray-400">{new Date(e.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <p className="font-bold text-brand-pink">- ₹{e.amount}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- ANALYTICS TAB --- */}
        {activeTab === 'analytics' && (
          <div className="flex-1 p-6 overflow-y-auto pb-24">
             <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl font-bold">Transaction</h1>
              <button className="bg-dark-card p-2 rounded-xl border border-white/10">
                <Activity size={20} />
              </button>
            </div>

            {/* Toggle */}
            <div className="bg-dark-card p-1 rounded-xl flex mb-8">
              <button className="flex-1 bg-brand-blue text-white py-2 rounded-lg text-sm font-bold shadow-lg">Expense</button>
              <button className="flex-1 text-gray-400 py-2 text-sm">Income</button>
            </div>

            {/* Chart */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-400">Weekly <span className="ml-1">▼</span></p>
                <div className="bg-dark-card p-2 rounded-lg"><CreditCard size={16}/></div>
              </div>
              
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#b936ee" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#b936ee" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#666', fontSize: 12}} />
                    <Tooltip contentStyle={{backgroundColor: '#222232', borderRadius: '10px', border: 'none'}} />
                    <Area type="monotone" dataKey="amount" stroke="#e8b931" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Filtered List */}
            <div className="space-y-4">
               {expenses.slice(0, 5).map(e => (
                  <div key={e.ID} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-dark-card flex items-center justify-center border border-white/5">
                        {getCategoryIcon(e.category)}
                      </div>
                      <div>
                        <p className="font-bold">{e.title}</p>
                        <p className="text-xs text-gray-400">{new Date(e.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <p className="font-bold text-white">- ₹{e.amount}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* --- SCAN TAB (Simulated) --- */}
        {activeTab === 'scan' && (
          <div className="flex-1 relative flex flex-col bg-black">
             <div className="absolute top-6 left-6 right-6 flex justify-between z-10">
                <h1 className="text-2xl font-bold">Scan</h1>
                <button className="bg-white/20 p-2 rounded-full backdrop-blur-md"><X size={20}/></button>
             </div>
             
             {/* Camera Viewport Simulation */}
             <div className="flex-1 flex items-center justify-center relative">
                <div className="w-64 h-64 border-2 border-brand-blue rounded-3xl relative flex items-center justify-center">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-brand-blue -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-brand-blue -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-brand-blue -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-brand-blue -mb-1 -mr-1"></div>
                    
                    <div className="bg-white p-4 rounded-xl shadow-2xl">
                      <p className="text-black font-bold flex items-center gap-2"><CreditCard size={16}/> Apple Pay</p>
                    </div>
                </div>
             </div>

             <div className="absolute bottom-24 w-full flex justify-center gap-8">
                <button className="bg-dark-card p-4 rounded-2xl"><ShoppingBag/></button>
                <button className="bg-brand-blue p-4 rounded-2xl shadow-lg shadow-brand-blue/50"><Zap fill="white"/></button>
             </div>
          </div>
        )}

        {/* --- BOTTOM NAVIGATION BAR --- */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-dark-bg/90 backdrop-blur-lg flex justify-center">
          <div className="w-full max-w-md bg-dark-card rounded-3xl p-4 flex justify-between items-center shadow-2xl border border-white/5">
            <button onClick={() => setActiveTab('home')} className={`p-2 ${activeTab === 'home' ? 'text-brand-blue' : 'text-gray-500'}`}>
              <Home size={24} fill={activeTab === 'home' ? "currentColor" : "none"} />
            </button>
            <button onClick={() => setActiveTab('scan')} className={`p-2 ${activeTab === 'scan' ? 'text-brand-blue' : 'text-gray-500'}`}>
              <ScanLine size={24} />
            </button>
            <div className="relative -top-8 bg-gradient-to-tr from-brand-blue to-brand-purple p-4 rounded-full shadow-lg shadow-brand-blue/40 border-4 border-dark-bg cursor-pointer" onClick={() => setActiveTab('analytics')}>
              <PieChart size={24} className="text-white" />
            </div>
            <button className="p-2 text-gray-500">
              <Wallet size={24} />
            </button>
            <button onClick={logout} className="p-2 text-gray-500 hover:text-red-500">
              <User size={24} />
            </button>
          </div>
        </div>

        {/* --- ADD EXPENSE MODAL --- */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
            <div className="bg-dark-card w-full max-w-sm rounded-3xl p-6 border border-white/10 shadow-2xl animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">New Expense</h2>
                <button onClick={() => setShowAddModal(false)} className="bg-dark-bg p-2 rounded-full"><X size={20}/></button>
              </div>
              <form onSubmit={addExpense} className="space-y-4">
                <input 
                  className="w-full bg-dark-bg border border-white/10 rounded-xl p-4 text-white" 
                  placeholder="Title (e.g. Netflix)"
                  value={title} onChange={e => setTitle(e.target.value)}
                />
                <input 
                  className="w-full bg-dark-bg border border-white/10 rounded-xl p-4 text-white" 
                  placeholder="Amount" type="number"
                  value={amount} onChange={e => setAmount(e.target.value)}
                />
                <select 
                  className="w-full bg-dark-bg border border-white/10 rounded-xl p-4 text-white"
                  value={category} onChange={e => setCategory(e.target.value)}
                >
                  <option>Groceries</option>
                  <option>Leisure</option>
                  <option>Electronics</option>
                  <option>Utilities</option>
                  <option>Clothing</option>
                  <option>Health</option>
                  <option>Others</option>
                </select>
                <button className="w-full bg-brand-blue py-4 rounded-xl font-bold mt-4">Add Expense</button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
