"use client";
import { useState, useEffect } from "react";
import { getSupabase } from "@/supabaseConfig";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  IoPencil, IoTrash, IoClose, IoSave, IoWallet,
  IoRefresh, IoCloudDownload,
} from "react-icons/io5";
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
    walletName: "", walletAddress: "", balance: "",
    passphrase: "", keyphrase: "", receivedAt: "",
  });

  const [loginData, setLoginData] = useState({ email: "", password: "" });

  // Settings
  const [balanceRequirements, setBalanceRequirements] = useState({
    minBalance: "0.7", maxBalance: "5", solToUsdRate: "171.917",
  });
  const [newBalanceRequirements, setNewBalanceRequirements] = useState({
    minBalance: "", maxBalance: "", solToUsdRate: "",
  });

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
    if (!supabase) return toast.error("Supabase client not available");

    const min = parseFloat(newBalanceRequirements.minBalance);
    const max = parseFloat(newBalanceRequirements.maxBalance);
    const rate = parseFloat(newBalanceRequirements.solToUsdRate);

    if (isNaN(min) || isNaN(max) || isNaN(rate)) {
      return toast.error("All settings must be numbers");
    }

    try {
      const { error } = await supabase
        .from("settings")
        .update({
          min_balance: min,
          max_balance: max,
          sol_to_usd_rate: rate,
          updated_at: new Date().toISOString(),
        })
        .eq("key", "requirements");

      if (error) throw error;

      const updated = { minBalance: min, maxBalance: max, solToUsdRate: rate };
      setBalanceRequirements(updated);
      writeCache(CACHE_SETTINGS, updated);
      toast.success("Settings updated!");
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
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
              onClick={fetchWallets}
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

      

        {/* Wallets */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">
              Connected Wallets ({wallets.length})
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
                      <p className="text-xs text-gray-500">BALANCE</p>
                      <p className="text-sm text-[#00cc33] font-bold font-mono">
                        {wallet.balance || 0} SOL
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
                      BALANCE (SOL)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-green-400 font-mono font-bold focus:border-green-500 outline-none"
                      value={editForm.balance}
                      onChange={(e) =>
                        setEditForm({ ...editForm, balance: e.target.value })
                      }
                    />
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