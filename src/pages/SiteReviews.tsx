import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import TravelerReviews from "@/components/reviews/TravelerReviews";

export default function SiteReviews() {
  return (
    <div className="flex min-h-screen flex-col pt-10">
      <SEOHead
        title="Tripile Customer Reviews & Travel Experiences"
        description="Read published reviews from travelers who booked flights, hotels and trips with Tripile, and share your own experience."
      />
      <Header />
      <main className="flex-grow bg-background">
        <TravelerReviews variant="page" />
      </main>
      <Footer />
    </div>
  );
}
