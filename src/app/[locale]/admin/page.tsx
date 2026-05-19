import { createClient } from '@/lib/supabase/server';
import { getTranslations } from 'next-intl/server';
import { Users, ShoppingBag, DollarSign, PackageOpen } from 'lucide-react';
import { Link } from '@/i18n/routing';

export default async function AdminDashboard() {
  const t = await getTranslations('Admin');
  const supabase = await createClient();

  // Basic stats fetching (using demo values or real counts)
  const { count: ordersCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
  const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">{t('dashboard')}</h1>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
          <div className="p-4 bg-primary-green/10 text-primary-green rounded-xl">
            <ShoppingBag size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Commandes Totales</p>
            <p className="text-2xl font-bold">{ordersCount || 0}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
          <div className="p-4 bg-primary-red/10 text-primary-red rounded-xl">
            <PackageOpen size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Produits Actifs</p>
            <p className="text-2xl font-bold">{productsCount || 6}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
          <div className="p-4 bg-blue-500/10 text-blue-500 rounded-xl">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Revenus</p>
            <p className="text-2xl font-bold">€ 0.00</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
          <div className="p-4 bg-orange-500/10 text-orange-500 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Clients</p>
            <p className="text-2xl font-bold">0</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Commandes Récentes</h2>
          <div className="flex flex-col items-center justify-center py-12 text-center">
             <PackageOpen size={48} className="text-muted-foreground mb-4 opacity-50" />
             <p className="text-muted-foreground mb-4">Aucune commande récente</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Actions Rapides</h2>
          <div className="grid grid-cols-2 gap-4">
            <button className="bg-muted hover:bg-muted/80 p-4 rounded-xl text-center font-medium transition-colors">
              Ajouter un Produit
            </button>
            <button className="bg-muted hover:bg-muted/80 p-4 rounded-xl text-center font-medium transition-colors">
              Gérer les Catégories
            </button>
            <button className="bg-muted hover:bg-muted/80 p-4 rounded-xl text-center font-medium transition-colors">
              Paramètres
            </button>
            <button className="bg-muted hover:bg-muted/80 p-4 rounded-xl text-center font-medium transition-colors text-primary-red">
              Se Déconnecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
