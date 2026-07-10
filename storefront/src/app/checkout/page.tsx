import CheckoutView from "@/components/CheckoutView";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <CheckoutView />
      </main>
      <Footer />
    </div>
  );
}
