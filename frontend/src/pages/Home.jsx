import { Link } from "react-router-dom";

const categories = [
  { name: "Tractors", count: "Power for every field", image: "photo-1530267981375-f0de937f5f13", alt: "Tractor working across a farm field" },
  { name: "Harvesters", count: "Bring in the harvest", image: "photo-1773412910302-19bdca7f3ef6", alt: "Combine harvester working through a golden wheat field" },
  { name: "Cultivators", count: "Prepare your soil", image: "photo-1700158138836-2f278d00e062", alt: "Tractor pulling a cultivator through a field" },
  { name: "Ploughs", count: "Turn the earth with ease", image: "photo-1682805104677-e483d4b7f425", alt: "Tractor-mounted plough turning a field" },
  { name: "Seeders", count: "Make every season count", image: "photo-1717992619730-89d423299c36", alt: "Agricultural planter drilling seed across a field" },
  { name: "Sprayers", count: "Care for every crop", image: "photo-1715360378677-d6375ac03dbf", alt: "Tractor-mounted crop sprayer working in a field" },
];

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function CategoryCard({ name, count, image, alt }) {
  const imageUrl = `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`;
  return (
    <Link to="/browse" className="category-card group overflow-hidden rounded-2xl border border-[#e6ece6] bg-white no-underline shadow-[0_4px_16px_rgba(26,54,35,0.04)] transition duration-200 hover:-translate-y-1 hover:border-[#c7d9cb] hover:shadow-[0_14px_30px_rgba(26,54,35,0.11)] focus-visible:outline">
      <div className="relative h-44 overflow-hidden bg-[#e8eee8] sm:h-48">
        <img src={imageUrl} alt={alt} loading="lazy" className="h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#102518]/45 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-4 rounded-full border border-white/40 bg-white/90 px-3 py-1 text-xs font-semibold text-[#314d39] backdrop-blur">Equipment</span>
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-[#203729]">{name}</h3>
          <p className="mt-1 text-xs text-[#718076]">{count}</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e0e9e1] text-[#1d6a3d] transition group-hover:border-[#1d6a3d] group-hover:bg-[#1d6a3d] group-hover:text-white"><ArrowIcon /></span>
      </div>
    </Link>
  );
}

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-[#f5f7f2]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:px-10 lg:py-20">
          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce8dc] bg-white/80 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#42634b] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#5d9a64]" />
              A better way to get field-ready
            </div>
            <h1 className="font-display text-[2.8rem] leading-[1.08] tracking-[-0.045em] text-[#1c3325] sm:text-6xl lg:text-[4.15rem]">
              The right equipment.<br /><span className="text-[#397449]">Right when you need it.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#617066] sm:text-lg sm:leading-8">
              Find and rent trusted farm equipment from owners in your community. Get the tools for the season without the cost of owning them.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/browse" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#1d6a3d] px-6 py-3 text-sm font-semibold text-white no-underline shadow-[0_6px_16px_rgba(29,106,61,0.18)] transition hover:bg-[#165832]">
                Browse equipment <ArrowIcon />
              </Link>
              <Link to="/list-tool" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d3dfd5] bg-white px-6 py-3 text-sm font-semibold text-[#304a39] no-underline transition hover:border-[#aebfae] hover:bg-[#fbfcfa]">
                List your equipment
              </Link>
            </div>
            <div className="mt-9 flex items-center gap-3 text-sm text-[#68776d]">
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d7e4d6] bg-white text-[#397449]">✓</span>
              <span><strong className="font-semibold text-[#344e3b]">Made for farmers</strong> and the people who support them</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl lg:ml-auto">
            <div className="absolute -right-6 -top-7 h-32 w-32 rounded-full bg-[#dce9d8] sm:-right-10 sm:-top-10 sm:h-48 sm:w-48" />
            <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full border border-[#d4e1d3] sm:-bottom-8 sm:-left-8 sm:h-40 sm:w-40" />
            <div className="relative h-[300px] overflow-hidden rounded-[1.5rem] shadow-[0_22px_60px_rgba(32,59,38,0.19)] sm:h-[420px] sm:rounded-[2rem]">
              <img src="https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=1600&q=90" alt="Tractor at work in an agricultural field" fetchPriority="high" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14281a]/50 via-transparent to-[#14281a]/5" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 sm:bottom-7 sm:left-7 sm:right-7">
                <div className="max-w-[260px] rounded-xl border border-white/35 bg-white/90 p-4 shadow-lg backdrop-blur-md sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#63806a]">Grow together</p>
                  <p className="mt-1.5 text-sm font-semibold leading-5 text-[#263d2d] sm:text-base">Share equipment. Strengthen your harvest.</p>
                </div>
                <div className="hidden rounded-xl border border-white/30 bg-white/90 p-3 shadow-lg backdrop-blur-md sm:block">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-8 w-8 text-[#1d6a3d]"><path d="M4 19c3.2-1.8 5-4.5 5-8M4 19c1.4-3.6 4-5.4 7.8-5.4M4 19h16M12 19V8.5M12 12.5c0-4.1 2.3-6.4 7-7-.2 4.3-2.4 6.7-7 7Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#53815b]">Find what you need</p>
            <h2 id="categories-heading" className="font-display mt-2 text-3xl tracking-[-0.035em] text-[#1c3325] sm:text-4xl">Equipment for every season</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#6a786e] sm:text-base">Explore the essentials that help keep your farm moving, from planting through harvest.</p>
          </div>
          <Link to="/browse" className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#28663d] no-underline hover:text-[#174e2b] sm:self-auto">View all equipment <ArrowIcon /></Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {categories.map((category) => <CategoryCard key={category.name} {...category} />)}
        </div>
      </section>
    </main>
  );
}
