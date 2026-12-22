import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Check,
  MapPin,
  Maximize2,
  Phone,
  Star,
  Users,
} from 'lucide-react';
import { BookingWidget } from '@/components/BookingWidget';
import { fetchDachaBySlug } from '@/lib/api';
import { buildDachaJsonLd, formatUzs, SITE_URL } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dacha = await fetchDachaBySlug(slug);
  if (!dacha) {
    return { title: 'Dacha topilmadi' };
  }

  return {
    title: `${dacha.title} — ${dacha.district}`,
    description: `${dacha.district} hududida ${dacha.maxGuests} kishigacha moʻljallangan dacha. Narxi: ${formatUzs(dacha.pricePerNight)} / kecha. ${dacha.description}`,
    alternates: {
      canonical: `${SITE_URL}/dachalar/${dacha.slug}`,
    },
    openGraph: {
      title: `${dacha.title} | OnlaynDacha`,
      description: dacha.description,
      url: `${SITE_URL}/dachalar/${dacha.slug}`,
      images: dacha.images.map((url) => ({ url })),
    },
  };
}

export default async function DachaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dacha = await fetchDachaBySlug(slug);

  if (!dacha) {
    notFound();
  }

  const schema = buildDachaJsonLd(dacha);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <Link
        href="/dachalar"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" /> Katalogga qaytish
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-4xl">
            {dacha.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-700" />
              {dacha.region}, {dacha.address}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {dacha.rating.toFixed(1)} ({dacha.reviewsCount} ta sharh)
            </span>
          </div>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100 sm:col-span-2 sm:aspect-[16/9]">
          <img
            src={dacha.images[0]}
            alt={dacha.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="grid gap-3">
          {dacha.images.slice(1, 3).map((img, i) => (
            <div
              key={img}
              className="aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100"
            >
              <img
                src={img}
                alt={`${dacha.title} — rasm ${i + 2}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          {/* Quick Specs */}
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs text-slate-500">Sigʻim</p>
                <p className="font-bold text-slate-900">{dacha.maxGuests} kishi</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <BedDouble className="h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs text-slate-500">Yotoqxona</p>
                <p className="font-bold text-slate-900">{dacha.bedrooms} ta</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Bath className="h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs text-slate-500">Yuvinish xonasi</p>
                <p className="font-bold text-slate-900">{dacha.bathrooms} ta</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Maximize2 className="h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs text-slate-500">Maydon</p>
                <p className="font-bold text-slate-900">{dacha.areaSqm} m²</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <section>
            <h2 className="text-xl font-bold text-slate-900">Dacha haqida</h2>
            <p className="mt-3 leading-relaxed text-slate-700">
              {dacha.description}
            </p>
          </section>

          {/* Amenities */}
          <section>
            <h2 className="text-xl font-bold text-slate-900">Qulayliklar</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {dacha.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800"
                >
                  <Check className="h-4 w-4 text-emerald-600" />
                  {amenity}
                </div>
              ))}
            </div>
          </section>

          {/* Owner Contact */}
          {dacha.owner && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
              <h2 className="text-lg font-bold text-emerald-950">Dacha egasi</h2>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="font-medium text-slate-800">
                  {dacha.owner.fullName}
                </p>
                <a
                  href={`tel:${dacha.owner.phone}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-800 shadow-sm"
                >
                  <Phone className="h-4 w-4" />
                  {dacha.owner.phone}
                </a>
              </div>
            </section>
          )}

          {/* Reviews */}
          <section>
            <h2 className="text-xl font-bold text-slate-900">
              Mehmonlar sharhlari ({dacha.reviews.length})
            </h2>
            {dacha.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Hozircha sharhlar yoʻq. Birinchi boʻlib fikr bildiring!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {dacha.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">
                        {rev.userName}
                      </p>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Booking Widget */}
        <div>
          <BookingWidget dacha={dacha} />
        </div>
      </div>
    </div>
  );
}
