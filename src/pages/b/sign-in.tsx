import Head from "next/head";
import { useEffect, useState } from "react";
import s from "@/buyer/buyer.module.css";

export default function BuyerSignIn() {
  const [token,setToken] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  useEffect(() => {
    function readLink() {
      if (location.hash.length <= 1) return;
      setMessage("");
      setToken(location.hash.slice(1));
      history.replaceState(history.state,"",location.pathname);
    }
    readLink();
    window.addEventListener("hashchange",readLink);
    return () => window.removeEventListener("hashchange",readLink);
  },[]);
  return <main className={s.root} style={{display:"grid",placeItems:"center"}}>
    <Head>
      <title>Buyer sign-in | Palm Beach Real Estate Pros</title>
      <meta name="robots" content="noindex,nofollow,noarchive"/>
      <meta name="referrer" content="no-referrer"/>
      <style>{"body{margin:0}"}</style>
    </Head>
    <section style={{maxWidth:430,padding:28,display:"grid",gap:20}}>
      <a href="/" className={s.eyebrow}>Palm Beach Real Estate Pros</a>
      <h1>{token ? "Open your buyer page" : "Buyer sign-in"}</h1>
      <p>{token ? "Continue only if this link came to your own inbox. This device will stay signed in for up to 30 days."
        : "Enter the email you used for your buyer inquiry or Facebook form. Open the email on the device you want to use."}</p>
      <form className={s.fields} onSubmit={async e => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        const email = new FormData(e.currentTarget).get("email");
        try {
          const response = await fetch("/api/buyer/access",{
            method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify(token ? {action:"confirm",token} : {action:"request",email}),
          });
          if (response.status === 503) {
            setMessage("Email sign-in is unavailable here. Please try the main site or contact Paul at 561-255-7285.");
          } else if (token && response.status === 400) {
            setToken("");
            setMessage("That link is invalid, expired or already used. Request a fresh link.");
          } else if (!response.ok) throw Error();
          else if (token) location.replace("/b/me");
          else setMessage("If we have a matching buyer inquiry, check your inbox and spam folder for a one-time link. It expires in 15 minutes.");
        } catch { setMessage("We couldn’t process your request. Try again or call Paul at 561-255-7285."); }
        finally { setBusy(false); }
      }}>
        {!token && <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>}
        <button className={s.gold} disabled={busy}>{busy ? "Please wait…" : token ? "Confirm sign-in" : "Email me a sign-in link"}</button>
        <p role="status">{message}</p>
      </form>
      <small>Favorites and search edits stay in each browser. <a href="/privacy">Privacy</a></small>
    </section>
  </main>;
}
