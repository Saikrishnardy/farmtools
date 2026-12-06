import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Browse Equipment", to: "/browse" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "List Your Equipment", to: "/list-tool" },
];

function BrandMark() {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1d6a3d] text-white shadow-sm">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
        <path d="M4 19c3.2-1.8 5-4.5 5-8M4 19c1.4-3.6 4-5.4 7.8-5.4M4 19h16M12 19V8.5M12 12.5c0-4.1 2.3-6.4 7-7-.2 4.3-2.4 6.7-7 7Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setUsername("");
        return;
      }
      try {
        const userSnap = await getDoc(doc(db, "users", currentUser.uid));
        setUsername(userSnap.exists() ? userSnap.data().username : currentUser.displayName || "User");
      } catch {
        setUsername(currentUser.displayName || "User");
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <header className="relative z-20 border-b border-[#e8eee8] bg-white">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 lg:px-10">
        <Link to="/" className="flex shrink-0 items-center gap-3 no-underline" aria-label="FarmTools home">
          <BrandMark />
          <span className="text-[21px] font-bold tracking-[-0.045em] text-[#1c3425]">Farm<span className="text-[#1d6a3d]">Tools</span></span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map(({ label, to }) => (
            <Link key={to} to={to} className={`nav-link text-sm font-medium no-underline ${location.pathname === to ? "!text-[#1d6a3d]" : ""}`}>
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm font-medium text-[#43534a]">{username || "Account"}</span>
              <button onClick={handleLogout} className="rounded-lg border border-[#d8e2da] px-4 py-2 text-sm font-semibold text-[#2d4736] transition hover:bg-[#f5f8f5]">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-[#304a39] no-underline transition hover:bg-[#f5f8f5]">Log in</Link>
              <Link to="/register" className="rounded-lg bg-[#1d6a3d] px-4 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-[#165832]">Create account</Link>
            </>
          )}
        </div>

        <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e1e9e2] text-[#294331] md:hidden">
          {menuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          )}
        </button>
      </nav>

      <div id="mobile-navigation" className={`absolute inset-x-0 top-full border-b border-[#e8eee8] bg-white px-5 pb-5 pt-2 shadow-lg md:hidden ${menuOpen ? "" : "hidden"}`}>
          <div className="mx-auto flex max-w-7xl flex-col">
            {navItems.map(({ label, to }) => <Link key={to} to={to} className="rounded-lg px-3 py-3 text-sm font-medium text-[#304a39] no-underline hover:bg-[#f5f8f5]">{label}</Link>)}
            <div className="mt-3 flex gap-3 border-t border-[#edf1ed] pt-4">
              {user ? <>
                <span className="flex flex-1 items-center px-1 text-sm font-medium text-[#43534a]">{username || "Account"}</span>
                <button onClick={handleLogout} className="rounded-lg border border-[#d8e2da] px-4 py-2.5 text-sm font-semibold text-[#2d4736]">Log out</button>
              </> : <>
                <Link to="/login" className="flex-1 rounded-lg border border-[#d8e2da] px-4 py-2.5 text-center text-sm font-semibold text-[#2d4736] no-underline">Log in</Link>
                <Link to="/register" className="flex-1 rounded-lg bg-[#1d6a3d] px-4 py-2.5 text-center text-sm font-semibold text-white no-underline">Create account</Link>
              </>}
            </div>
          </div>
      </div>
    </header>
  );
}
