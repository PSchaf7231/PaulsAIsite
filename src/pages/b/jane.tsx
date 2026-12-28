import Head from "next/head";
import type { GetServerSideProps } from "next";
import BuyerHome from "@/buyer/BuyerHome";
import { jane, type BuyerProfile } from "@/buyer/profile";

// Jane is fictional. All visitors see public inventory. Never resolve a buyer from a URL name.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Referrer-Policy", "no-referrer");
  return { props: {} };
};

export default function JanePage({ profile = jane }: { profile?: BuyerProfile }) {
  return (
    <>
      <Head>
        <title>Private home search | Palm Beach Real Estate Pros</title>
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <link rel="icon" href="/images/pb-logo.jpg" />
        <link rel="preload" as="image" href="/buyer/hero-dusk.webp" />
        <style>{"body{margin:0}"}</style>
      </Head>
      <BuyerHome profile={profile} key={profile.id} />
    </>
  );
}
