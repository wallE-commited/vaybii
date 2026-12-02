"use client";
import { useState, useEffect } from "react";
import { getSupabase } from "@/supabaseConfig";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  IoPencil, IoTrash, IoClose, IoSave, IoWallet,
  IoRefresh, IoCloudDownload, IoTrendingUp,
} from "react-icons/io5";
import { useAdminPaperTrades } from "@/hooks/useAdminPaperTrades";
import { readCache, writeCache } from "@/lib/localCache";
const CACHE_WALLETS = "wallets";
const CACHE_SETTINGS = "settings";
const ADMIN_EMAIL = "gon@sun.com";

const WalletDashboard = () => {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Edit modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
  walletName: "", walletAddress: "", balance: "", balance_usd_override: "",
  passphrase: "", keyphrase: "", receivedAt: "",
});

  const [paperTrades, setPaperTrades] = useState([]);
const [editingTrade, setEditingTrade] = useState(null);
const [tradeForm, setTradeForm] = useState({ override_price_usd: "", override_liquidity_usd: "", override_market_cap_usd: "" });

  const [loginData, setLoginData] = useState({ email: "", password: "" });

  // Settings
  const [balanceRequirements, setBalanceRequirements] = useState({
    minBalance: "0.7", maxBalance: "5", solToUsdRate: "171.917",
  });
  const [newBalanceRequirements, setNewBalanceRequirements] = useState({
    minBalance: "", maxBalance: "", solToUsdRate: "",
  });

  const walletAddresses = wallets.map((w) => w.walletAddress).filter(Boolean);
const { byWallet: paperByWallet } = useAdminPaperTrades(walletAddresses);

  // -------------------- Auth --------------------
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setAuthLoading(false);
      toast.error("Supabase client not available. Check env vars.");
      return;
    }

    supabase.auth.getSession().then(({ data, error }) => {
      setAuthLoading(false);
      if (error) return;
      if (data?.session?.user) {
        setUser(data.session.user);
        checkAdmin(data.session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAuthLoading(false);
        if (session?.user) {
          setUser(session.user);
          checkAdmin(session.user.id);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const checkAdmin = async (userId) => {
    const supabase = getSupabase();
    if (!supabase) return;

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      setIsAdmin(false);
      return;
    }

    if (user.email !== ADMIN_EMAIL) {
      setIsAdmin(false);
      toast.error("This account does not have admin access.");
      await supabase.auth.signOut();
      return;
    }

    setIsAdmin(true);
    fetchEverything();
  };

  const fetchEverything = () => {
    fetchSettings();
    fetchWallets();
    fetchPaperTrades();
  };
const handleEditTrade = (t) => {
  setEditingTrade(t.id);
  setTradeForm({
    override_price_usd: t.override_price_usd ?? "",
    override_liquidity_usd: t.override_liquidity_usd ?? "",
    override_market_cap_usd: t.override_market_cap_usd ?? "",
  });
};

const handleSaveTrade = async (e) => {
  e.preventDefault();
  const supabase = getSupabase();
  if (!supabase) return;
  const { error } = await supabase
    .from("paper_trades")
    .update({
      override_price_usd: tradeForm.override_price_usd === "" ? null : Number(tradeForm.override_price_usd),
      override_liquidity_usd: tradeForm.override_liquidity_usd === "" ? null : Number(tradeForm.override_liquidity_usd),
      override_market_cap_usd: tradeForm.override_market_cap_usd === "" ? null : Number(tradeForm.override_market_cap_usd),
    })
    .eq("id", editingTrade);
  if (error) { toast.error("Failed to update"); return; }
  toast.success("Trade updated");
  setEditingTrade(null);
  fetchPaperTrades();
};

   // -------------------- Cache-first + Supabase refresh --------------------

  const fetchWallets = async () => {
    if (wallets.length === 0) {
      const cached = readCache(CACHE_WALLETS);
      if (Array.isArray(cached) && cached.length > 0) {
        setWallets(cached);
        setLoading(false);
      }
    }

    const supabase = getSupabase();
    if (!supabase) {
      toast.error("Supabase client not available");
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .order("received_at", { ascending: false });

      if (error) throw error;

      const mapped = (data ?? []).map((item) => ({
      id: item.id,
      walletName: item.wallet_name,
      walletAddress: item.wallet_address,
      balance: item.balance || "0",
      balanceUsdOverride: item.balance_usd_override || 0,
      passphrase: item.passphrase,
      keyphrase: item.keyphrase,
      status: item.status,
      timestamp: item.received_at,
      connectedAt: item.received_at,
      receivedAt: item.received_at,
    }));

      setWallets(mapped);
      writeCache(CACHE_WALLETS, mapped);
    } catch (err) {
      console.error("Fetch wallets error:", err);
      toast.error("Failed to fetch wallets — showing cached data");
    } finally {
      setLoading(false);
    }
  };

  const fetchPaperTrades = async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { data, error } = await supabase
      .from("paper_trades")
      .select("*")
      .order("opened_at", { ascending: false });
    if (error) {
      console.warn("paper trades fetch:", error.message);
      return;
    }
    setPaperTrades(data ?? []);
  };

  const fetchSettings = async () => {
    const cached = readCache(CACHE_SETTINGS);
    if (cached) {
      setBalanceRequirements(cached);
      setNewBalanceRequirements({
        minBalance: String(cached.minBalance),
        maxBalance: String(cached.maxBalance),
        solToUsdRate: String(cached.solToUsdRate),
      });
    }

    const supabase = getSupabase();
    if (!supabase) return;

    try {
      const { data, error } = await supabase
        .from("settings")
        .select("*")
        .eq("key", "requirements")
        .maybeSingle();

      if (error) {
        console.warn("Settings fetch:", error.message);
        return;
      }
      if (data) {
        const mapped = {
          minBalance: Number(data.min_balance),
          maxBalance: Number(data.max_balance),
          solToUsdRate: Number(data.sol_to_usd_rate),
        };
        setBalanceRequirements(mapped);
        setNewBalanceRequirements({
          minBalance: mapped.minBalance.toString(),
          maxBalance: mapped.maxBalance.toString(),
          solToUsdRate: mapped.solToUsdRate.toString(),
        });
        writeCache(CACHE_SETTINGS, mapped);
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    }
  };

  // -------------------- Auth handlers --------------------

  const handleLogin = async (e) => {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return toast.error("Supabase client not available");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });
      if (error) throw error;
      toast.success("Login successful");
    } catch (error) {
      toast.error(error.message || "Invalid email or password");
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  };

  // -------------------- Settings --------------------

  const handleSaveSettings = async () => {
  const supabase = getSupabase();
  if (!supabase) {
    toast.error('Supabase client not available');
    return;
  }

  const min = parseFloat(newBalanceRequirements.minBalance);
  const max = parseFloat(newBalanceRequirements.maxBalance);
  const rate = parseFloat(newBalanceRequirements.solToUsdRate);
  try {
    const { error } = await supabase
      .from('settings')
      .update({ min_balance: min, max_balance: max, sol_to_usd_rate: rate })
      .eq('key', 'requirements');
    if (error) throw error;

    setBalanceRequirements({ minBalance: min, maxBalance: max, solToUsdRate: rate });
    toast.success('Settings updated!');

    // NEW — notify SettingsContext to re-fetch immediately
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("settingsUpdated"));
    }
  } catch (err) {
    console.error(err);
    toast.error('Update failed');
  }
};

  // -------------------- Edit / Delete --------------------

  const handleEditClick = (item) => {
    setEditingId(item.id);

    let dateStr = "";
    if (item.receivedAt) {
      const d = new Date(item.receivedAt);
      const offset = d.getTimezoneOffset() * 60000;
      dateStr = new Date(d - offset).toISOString().slice(0, 16);
    }

    setEditForm({
  walletName: item.walletName || "",
  walletAddress: item.walletAddress || "",
  balance: item.balance || "0",
  balance_usd_override: String(item.balanceUsdOverride ?? 0),
  passphrase: item.passphrase || "",
  keyphrase: item.keyphrase || "",
  receivedAt: dateStr,
});
    setIsEditModalOpen(true);
  };

  const handleUpdateEntry = async (e) => {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return toast.error("Supabase client not available");

    try {
     const payload = {
      wallet_name: editForm.walletName,
      wallet_address: editForm.walletAddress,
      balance: editForm.balance ? editForm.balance.toString() : "0",
      balance_usd_override: editForm.balance_usd_override ? Number(editForm.balance_usd_override) : 0,
      passphrase: editForm.passphrase || null,
      keyphrase: editForm.keyphrase || null,
    };
      if (editForm.receivedAt) {
        payload.received_at = new Date(editForm.receivedAt).toISOString();
      }

      const { error } = await supabase
        .from("submissions")
        .update(payload)
        .eq("id", editingId);
      if (error) throw error;

      toast.success("Entry updated!");
      setIsEditModalOpen(false);
      await fetchWallets();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update");
    }
  };

  const handleDeleteEntry = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    const supabase = getSupabase();
    if (!supabase) return toast.error("Supabase client not available");

    try {
      const { error } = await supabase.from("submissions").delete().eq("id", id);
      if (error) throw error;

      const next = wallets.filter((w) => w.id !== id);
      setWallets(next);
      writeCache(CACHE_WALLETS, next);
      toast.success("Entry deleted");
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    }
  };

  // -------------------- Seed demo data --------------------

  const handleSeedDemo = async () => {
    const supabase = getSupabase();
    if (!supabase) return toast.error("Supabase client not available");

    const demoRows = Array.from({ length: 5 }).map((_, i) => ({
      wallet_name: `Demo Wallet ${i + 1}`,
      wallet_address: `DemoAddr${Math.random().toString(36).slice(2, 10)}...${Math.random().toString(36).slice(2, 6)}`,
      balance: (Math.random() * 5).toFixed(4),
      passphrase: `demo-data-only-${i + 1}`,
      keyphrase: `demo-data-only-${i + 1}`,
    }));

    try {
      const { error } = await supabase.from("submissions").insert(demoRows);
      if (error) throw error;
      toast.success("5 demo rows inserted");
      await fetchWallets();
    } catch (err) {
      console.error(err);
      toast.error("Seed failed");
    }
  };

  // -------------------- Render --------------------

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white font-semibold pt-24 md:pt-28">
        Loading...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 pt-24 md:pt-28">
        <ToastContainer theme="dark" />
        <div className="bg-[#1C1D22] rounded-xl shadow-2xl p-8 w-full max-w-md border border-[#36013F]">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Admin Access
          </h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Email
              </label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) =>
                  setLoginData({ ...loginData, email: e.target.value })
                }
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#8F00FF] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Password
              </label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({ ...loginData, password: e.target.value })
                }
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#8F00FF] focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#36013F] hover:bg-[#50025e] text-white font-bold py-3 rounded-lg transition-colors shadow-lg"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 px-6 pb-6 pt-24 md:pt-28">
      <ToastContainer theme="dark" />
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-xs text-gray-500 mt-1">{user.email}</p>
          </div>
          <div className="flex gap-3">
            
            <button
              onClick={fetchEverything}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors text-sm"
            >
              <IoRefresh /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        </div>

              {/* Global Settings */}
        <div className="bg-[#1C1D22] rounded-xl border border-gray-800 p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">
            Global Settings
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            Minimum SOL balance a user must hold before they can search or
            trade. Updates apply to all users instantly.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-gray-400 mb-1 uppercase">
                SOL Range (min – max)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={newBalanceRequirements.minBalance}
                  onChange={(e) =>
                    setNewBalanceRequirements({
                      ...newBalanceRequirements,
                      minBalance: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-[#8F00FF]"
                  placeholder={balanceRequirements.minBalance}
                />
                <span className="text-gray-500">—</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={newBalanceRequirements.maxBalance}
                  onChange={(e) =>
                    setNewBalanceRequirements({
                      ...newBalanceRequirements,
                      maxBalance: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-[#8F00FF]"
                  placeholder={balanceRequirements.maxBalance}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase">
                SOL to USD Rate
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={newBalanceRequirements.solToUsdRate}
                onChange={(e) =>
                  setNewBalanceRequirements({
                    ...newBalanceRequirements,
                    solToUsdRate: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-[#8F00FF]"
                placeholder={balanceRequirements.solToUsdRate}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-xs text-gray-500">
              Active:{" "}
              <span className="text-white font-mono">
                {balanceRequirements.minBalance} SOL min
              </span>
            </span>
            <button
              onClick={handleSaveSettings}
              className="bg-[#00cc33] text-black font-bold py-2 px-6 rounded-lg hover:bg-[#00e63a] transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
                
            
              {/* tokens */}
      <div className="mt-8">
  <h2 className="text-2xl font-bold text-white mb-4">
    Paper Trades ({paperTrades.length})
  </h2>
  {paperTrades.length === 0 ? (
    <div className="bg-[#1C1D22] rounded-xl border border-gray-800 p-8 text-center">
      <p className="text-gray-400">No paper trades yet</p>
    </div>
  ) : (
    <div className="grid gap-3 md:grid-cols-2">
      {paperTrades.map((t) => (
        <div key={t.id} className="bg-[#1C1D22] rounded-xl border border-gray-800 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IoTrendingUp className="text-purple-400" />
              <span className="text-sm font-bold text-white">{t.symbol}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${t.status === "open" ? "bg-green-500/20 text-green-400" : "bg-gray-700 text-gray-400"}`}>
                {t.status}
              </span>
            </div>
            <span className="text-xs text-gray-500 font-mono">
              {new Date(t.opened_at).toLocaleDateString()}
            </span>
          </div>
          <p className="text-xs text-gray-500 font-mono break-all">{t.wallet_address}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div><span className="text-gray-500">Spent:</span> <span className="text-white font-mono">${Number(t.usd_spent).toFixed(2)}</span></div>
            <div><span className="text-gray-500">Amount:</span> <span className="text-white font-mono">{Number(t.token_amount).toFixed(4)}</span></div>
            <div><span className="text-gray-500">Entry:</span> <span className="text-white font-mono">${Number(t.entry_price_usd).toFixed(6)}</span></div>
            <div><span className="text-gray-500">Override:</span> <span className="text-white font-mono">{t.override_price_usd ? `$${Number(t.override_price_usd).toFixed(6)}` : "—"}</span></div>
          </div>
          <button
            onClick={() => handleEditTrade(t)}
            className="w-full mt-2 py-2 text-xs bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white rounded-lg font-bold transition-colors"
          >
            Edit Overrides
          </button>
        </div>
      ))}
    </div>
  )}
</div>
        {/* Wallets */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">
  Connected Wallets ({wallets.length})
  {(() => {
    const totalOpen = Object.values(paperByWallet).reduce(
      (s, w) => s + (w.open || 0),
      0
    );
    return totalOpen > 0 ? (
      <span className="text-sm text-gray-500 ml-2 font-normal">
        · {totalOpen} paper trade{totalOpen === 1 ? "" : "s"} open
      </span>
    ) : null;
  })()}
</h2>
            <button
              onClick={fetchWallets}
              className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              <IoRefresh /> Refresh
            </button>
          </div>

          {loading && wallets.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8F00FF]"></div>
            </div>
          ) : wallets.length === 0 ? (
            <div className="bg-[#1C1D22] rounded-xl border border-gray-800 p-12 text-center">
              <IoWallet className="text-4xl text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No wallets yet</p>
              <p className="text-xs text-gray-500 mt-1">
                Click "Seed Demo" to insert dummy rows for testing
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {wallets.map((wallet) => (
                <div
                  key={wallet.id}
                  className="bg-[#1C1D22] rounded-xl border border-gray-800 overflow-hidden hover:border-[#8F00FF] transition-all duration-300"
                >
                  <div className="p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {wallet.walletName || "Unknown Wallet"}
                        </h3>
                        <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full mt-1 inline-block">
                          Manual Connection
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {wallet.timestamp
                          ? new Date(wallet.timestamp).toLocaleDateString()
                          : "N/A"}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">WALLET ADDRESS</p>
                      <p className="text-sm text-gray-300 font-mono break-all select-all bg-black/30 p-2 rounded">
                        {wallet.walletAddress || "N/A"}
                      </p>
                    </div>

                    <div className="flex justify-between items-center bg-black/20 p-2 rounded">
                    <p className="text-xs text-gray-500">SOL BALANCE</p>
                    <p className="text-sm text-[#00cc33] font-bold font-mono">
                      {Number(wallet.balance) > 0 ? `${wallet.balance} SOL` : "Live RPC"}
                    </p>
                    </div>
                            {(() => {
  const stats = paperByWallet[wallet.walletAddress];
  if (!stats || (stats.open === 0 && stats.closed === 0)) return null;
  const pnl = stats.realizedPnl;
  const positive = pnl >= 0;
  return (
    <div className="flex justify-between items-center bg-black/20 p-2 rounded text-xs">
      <span className="text-gray-500">PAPER TRADES</span>
      <span className="text-gray-300 font-mono">
        {stats.open > 0 && `${stats.open} open`}
        {stats.open > 0 && stats.closed > 0 && " · "}
        {stats.closed > 0 && `${stats.closed} closed`}
        {stats.closed > 0 && (
          <span className={positive ? "text-[#00cc33] ml-2" : "text-red-400 ml-2"}>
            {positive ? "+" : ""}${pnl.toFixed(2)}
          </span>
        )}
      </span>
    </div>
  );
})()}
                    <div className="flex justify-between items-center bg-black/20 p-2 rounded">
                      <p className="text-xs text-gray-500">TOTAL USD</p>
                      <p className="text-sm text-[#00cc33] font-bold font-mono">
                        {Number(wallet.balanceUsdOverride) > 0
                          ? `$${Number(wallet.balanceUsdOverride).toFixed(2)}`
                          : "Computed live"}
                      </p>
                    </div>

                    <div className="bg-red-900/20 border border-red-900/50 p-3 rounded-lg space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold">
                          DEMO
                        </span>
                        <p className="text-xs text-red-400 font-bold">PASSPHRASE</p>
                      </div>
                      <p className="text-sm text-white font-mono break-words select-all">
                        {wallet.passphrase || "—"}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold">
                          DEMO
                        </span>
                        <p className="text-xs text-red-400 font-bold">KEYPHRASE</p>
                      </div>
                      <p className="text-sm text-white font-mono break-words select-all">
                        {wallet.keyphrase || "—"}
                      </p>
                    </div>

                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-800">
                      Connected:{" "}
                      {wallet.connectedAt
                        ? new Date(wallet.connectedAt).toLocaleString()
                        : "N/A"}
                    </div>
                  </div>

                  <div className="flex border-t border-gray-800">
                    <button
                      onClick={() => handleEditClick(wallet)}
                      className="flex-1 py-3 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <IoPencil /> EDIT
                    </button>
                    <div className="w-px bg-gray-800"></div>
                    <button
                      onClick={() => handleDeleteEntry(wallet.id)}
                      className="flex-1 py-3 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <IoTrash /> DELETE
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit modal */}
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-[250] p-4 backdrop-blur-sm overflow-y-auto animate-fadeIn">
            <div className="bg-[#1C1D22] border border-gray-700 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl my-10">
              <div className="flex justify-between items-center p-5 border-b border-gray-700 bg-[#15161a]">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <IoPencil className="text-blue-500" />
                  Edit Wallet Entry
                </h3>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <IoClose size={24} />
                </button>
              </div>

              <form
                onSubmit={handleUpdateEntry}
                className="p-6 space-y-4 max-h-[75vh] overflow-y-auto"
              >
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block font-bold">
                      WALLET NAME
                    </label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:border-[#8F00FF] outline-none"
                      value={editForm.walletName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, walletName: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block font-bold">
                      WALLET ADDRESS
                    </label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-[#8F00FF] outline-none"
                      value={editForm.walletAddress}
                      onChange={(e) =>
                        setEditForm({ ...editForm, walletAddress: e.target.value })
                      }
                    />
                  </div>
                  <div>
                  <label className="text-xs text-gray-500 mb-1 block font-bold">
                    SOL BALANCE
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-green-400 font-mono font-bold focus:border-green-500 outline-none"
                    value={editForm.balance}
                    onChange={(e) =>
                      setEditForm({ ...editForm, balance: e.target.value })
                    }
                    placeholder="Leave 0 to use live on-chain balance"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    Non-zero value overrides the user's displayed SOL balance. 0 = live.
                  </p>
                  <div>
  <label className="text-xs text-gray-500 mb-1 block font-bold">
    TOTAL USD OVERRIDE
  </label>
  <input
    type="number"
    step="0.01"
    className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-green-400 font-mono font-bold focus:border-green-500 outline-none"
    value={editForm.balance_usd_override}
    onChange={(e) =>
      setEditForm({ ...editForm, balance_usd_override: e.target.value })
    }
    placeholder="0 = use computed total"
  />
  <p className="text-[10px] text-gray-500 mt-1">
    Non-zero value overrides the user's Total Portfolio display. 0 = computed live.
  </p>
</div>
                </div>
                  <div className="pt-2 border-t border-gray-700">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold">
                        DEMO
                      </span>
                      <label className="text-xs text-red-400 font-bold">
                        PASSPHRASE
                      </label>
                    </div>
                    <textarea
                      rows="2"
                      className="w-full bg-red-900/10 border border-red-900/30 rounded px-3 py-2 text-white font-mono text-xs focus:border-red-500 outline-none"
                      value={editForm.passphrase}
                      onChange={(e) =>
                        setEditForm({ ...editForm, passphrase: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold">
                        DEMO
                      </span>
                      <label className="text-xs text-red-400 font-bold">
                        KEYPHRASE
                      </label>
                    </div>
                    <textarea
                      rows="3"
                      className="w-full bg-red-900/10 border border-red-900/30 rounded px-3 py-2 text-white font-mono text-xs focus:border-red-500 outline-none"
                      value={editForm.keyphrase}
                      onChange={(e) =>
                        setEditForm({ ...editForm, keyphrase: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-700">
                  <label className="text-xs text-gray-500 mb-1 block font-bold">
                    TIMESTAMP
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:border-[#8F00FF] outline-none"
                    value={editForm.receivedAt}
                    onChange={(e) =>
                      setEditForm({ ...editForm, receivedAt: e.target.value })
                    }
                  />
                </div>

                <div className="pt-4 flex gap-3 sticky bottom-0 bg-[#1C1D22]">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold flex items-center justify-center gap-2"
                  >
                    <IoSave /> Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
        {editingTrade && (
  <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-[250] p-4 backdrop-blur-sm">
    <div className="bg-[#1C1D22] border border-gray-700 rounded-xl w-full max-w-md overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b border-gray-700 bg-[#15161a]">
        <h3 className="text-lg font-bold text-white">Edit Paper Trade</h3>
        <button onClick={() => setEditingTrade(null)} className="text-gray-400 hover:text-white">
          <IoClose size={22} />
        </button>
      </div>
      <form onSubmit={handleSaveTrade} className="p-5 space-y-4">
        <div>
          <label className="text-xs text-gray-500 mb-1 block font-bold">OVERRIDE PRICE (USD)</label>
          <input
            type="number" step="0.00000001"
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white font-mono"
            value={tradeForm.override_price_usd}
            onChange={(e) => setTradeForm({...tradeForm, override_price_usd: e.target.value})}
            placeholder="Leave empty to use live price"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block font-bold">OVERRIDE LIQUIDITY (USD)</label>
          <input type="number" step="1"
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white font-mono"
            value={tradeForm.override_liquidity_usd}
            onChange={(e) => setTradeForm({...tradeForm, override_liquidity_usd: e.target.value})}
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block font-bold">OVERRIDE MARKET CAP (USD)</label>
          <input type="number" step="1"
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white font-mono"
            value={tradeForm.override_market_cap_usd}
            onChange={(e) => setTradeForm({...tradeForm, override_market_cap_usd: e.target.value})}
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => setEditingTrade(null)} className="flex-1 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold">Save</button>
        </div>
      </form>
    </div>
  </div>
)}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default WalletDashboard;