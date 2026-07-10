import CartView from "@/components/CartView";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function CartPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <CartView />
      </main>
      <Footer />
    </div>
  );
}
