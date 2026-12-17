import { useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  Package,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { initialOrders } from "./features/ordering/orders";
import { initialProducts } from "./features/inventory/products";
import { isFreshCategory, type Product } from "./features/inventory/types";

type Page = "overview" | "inventory" | "ordering";

const yen = new Intl.NumberFormat("ja-JP");
const pageTitles: Record<Page, string> = {
  overview: "ダッシュボード",
  inventory: "在庫一覧",
  ordering: "発注管理",
};

function App() {
  const [page, setPage] = useState<Page>("overview");
  const products = initialProducts;
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("すべて");
  const [message, setMessage] = useState("");

  const visibleProducts = products.filter((product) => {
    const matchesText = product.name.includes(search) || product.id.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "すべて" || product.category === category;
    return matchesText && matchesCategory;
  });

  function showMessage(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3200);
  }

  function addOrder() {
    setOrders((current) => [
      {
        id: `ORD-${1043 + current.length - initialOrders.length}`,
        supplier: "サンプルマート取引先",
        itemCount: 1,
        status: "下書き",
        orderedAt: "たった今",
      },
      ...current,
    ]);
    showMessage("発注の下書きを作成しました。");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div><strong>サンプルマート</strong><span>店舗業務ポータル</span></div>
        </div>
        <div className="store-select"><span className="store-dot" />青山一丁目店<ChevronDown size={15} /></div>
        <div className="nav-label">メニュー</div>
        <nav aria-label="メインメニュー">
          <NavButton icon={<LayoutDashboard size={18} />} active={page === "overview"} onClick={() => setPage("overview")}>ダッシュボード</NavButton>
          <NavButton icon={<Package size={18} />} active={page === "inventory"} onClick={() => setPage("inventory")}>在庫一覧</NavButton>
          <NavButton icon={<ShoppingCart size={18} />} active={page === "ordering"} onClick={() => setPage("ordering")}>発注管理</NavButton>
        </nav>
        <div className="sidebar-bottom">
          <button className="side-link"><CircleHelp size={17} />ヘルプ・使い方</button>
          <div className="user-card"><div className="avatar">青</div><div className="user-info"><strong>青山 花子</strong><span>売場担当者</span></div><ChevronDown size={15} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">店舗業務 <span>/</span> {pageTitles[page]}</div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="通知"><Bell size={18} /><i /></button>
            <div className="avatar avatar-small">青</div>
          </div>
        </header>

        <div className="content">
          {page === "overview" && (
            <Overview
              products={products}
              onOpen={setPage}
              orders={orders.length}
            />
          )}
          {page === "inventory" && (
            <InventoryPage
              products={visibleProducts}
              search={search}
              category={category}
              onSearch={setSearch}
              onCategory={setCategory}
            />
          )}
          {page === "ordering" && <OrderingPage orders={orders} onAdd={addOrder} />}
        </div>
      </main>
      {message && <div role="status" className="toast"><Check size={17} />{message}<button aria-label="閉じる" onClick={() => setMessage("")}><X size={15} /></button></div>}
    </div>
  );
}

function NavButton({
  icon,
  active,
  onClick,
  children,
}: {
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return <button className={`nav-item${active ? " active" : ""}`} onClick={onClick}>{icon}{children}</button>;
}

function Overview({
  products,
  onOpen,
  orders,
}: {
  products: Product[];
  onOpen: (page: Page) => void;
  orders: number;
}) {
  const lowStockCount = products.filter((item) => item.stockQuantity <= 7).length;
  const expiringCount = products.filter(
    (item) => isFreshCategory(item.category) && item.daysUntilExpiration <= 1,
  ).length;

  return (
    <>
      <div className="welcome-row">
        <div><p className="eyebrow">2026年12月18日（金）</p><h1>おはようございます、青山さん</h1><p className="muted">本日の店舗状況をお知らせします。</p></div>
        <button className="primary-button" onClick={() => onOpen("inventory")}><Package size={16} />在庫一覧を見る</button>
      </div>
      <section className="stats-grid">
        <StatCard label="登録商品数" value={`${products.length}`} unit="品目" icon={<Package />} tone="blue" detail="商品マスタ" />
        <StatCard label="在庫注意" value={`${lowStockCount}`} unit="品目" icon={<Bell />} tone="amber" detail="在庫 7 点以下" />
        <StatCard label="期限が近い生鮮品" value={`${expiringCount}`} unit="品目" icon={<Clock3 />} tone="red" detail="本日・明日期限" />
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-heading"><div><h2>期限が近い生鮮品</h2><p>商品の期限と在庫を確認できます</p></div><button className="text-button" onClick={() => onOpen("inventory")}>すべて見る <span>→</span></button></div>
          <div className="compact-list">
            {products.filter((item) => isFreshCategory(item.category) && item.daysUntilExpiration <= 1).slice(0, 4).map((item) => (
              <div className="compact-row" key={item.id}>
                <ProductThumb category={item.category} />
                <div className="compact-name"><strong>{item.name}</strong><span>{item.category}・在庫 {item.stockQuantity}{item.unit}</span></div>
                <span className={`expiry-pill ${item.daysUntilExpiration === 0 ? "today" : ""}`}>{item.daysUntilExpiration === 0 ? "本日期限" : "明日期限"}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel order-summary">
          <div className="section-heading"><div><h2>発注状況</h2><p>今週の発注を管理します</p></div><button className="text-button" onClick={() => onOpen("ordering")}>一覧を見る <span>→</span></button></div>
          <div className="order-total"><strong>{orders}</strong><span>件の発注</span><span className="positive">今週</span></div>
          <div className="summary-rule" />
          <div className="order-supplier"><div className="supplier-icon">北</div><div><strong>北の大地青果</strong><span>本日 09:12</span></div><span className="status-tag">発注済み</span></div>
          <div className="order-supplier"><div className="supplier-icon fish">港</div><div><strong>みなと鮮魚</strong><span>本日 08:45</span></div><span className="status-tag">発注済み</span></div>
        </section>
      </div>
    </>
  );
}

function StatCard({ label, value, unit, icon, tone, detail }: { label: string; value: string; unit: string; icon: React.ReactNode; tone: string; detail: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span className="stat-label">{label}</span><div className="stat-value">{value}<small>{unit}</small></div><span className="stat-detail">{detail}</span></div>;
}

function InventoryPage({
  products,
  search,
  category,
  onSearch,
  onCategory,
}: {
  products: Product[];
  search: string;
  category: string;
  onSearch: (value: string) => void;
  onCategory: (value: string) => void;
}) {
  return (
    <PageHeader title="在庫一覧" subtitle="店舗の商品と在庫状況を確認します">
      <section className="panel table-panel">
        <div className="table-toolbar">
          <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="商品名・商品コードで検索" /></label>
          <select className="filter-select" value={category} onChange={(event) => onCategory(event.target.value)} aria-label="カテゴリで絞り込み">
            {["すべて", "青果", "鮮魚", "精肉", "惣菜", "日配", "グロサリー"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="table-scroll"><table><thead><tr><th>商品</th><th>カテゴリ</th><th>販売価格（税込）</th><th>在庫数</th><th>期限まで</th><th>在庫状況</th></tr></thead><tbody>
          {products.map((product) => <tr key={product.id}><td><div className="table-product"><ProductThumb category={product.category} /><div><strong>{product.name}</strong><span>{product.id}</span></div></div></td><td><span className="category-label">{product.category}</span></td><td>¥{yen.format(product.priceInYen)}</td><td>{product.stockQuantity}<small className="unit">{product.unit}</small></td><td>{product.daysUntilExpiration > 10 ? "余裕あり" : product.daysUntilExpiration === 0 ? "本日期限" : `あと ${product.daysUntilExpiration} 日`}</td><td><span className={`stock-status ${product.stockQuantity <= 7 ? "low" : "normal"}`}><i />{product.stockQuantity <= 7 ? "少なめ" : "適正"}</span></td></tr>)}
        </tbody></table></div>
        <div className="table-footer">{products.length} 件の商品を表示</div>
      </section>
    </PageHeader>
  );
}

function OrderingPage({ orders, onAdd }: { orders: typeof initialOrders; onAdd: () => void }) {
  return (
    <PageHeader title="発注管理" subtitle="仕入先ごとの発注状況を確認します">
      <section className="panel table-panel">
        <div className="section-heading order-heading"><div><h2>発注一覧</h2><p>作成した発注と下書き</p></div><button className="primary-button" onClick={onAdd}><ShoppingCart size={16} />発注を作成</button></div>
        <div className="table-scroll"><table><thead><tr><th>発注番号</th><th>仕入先</th><th>商品数</th><th>作成日時</th><th>ステータス</th></tr></thead><tbody>
          {orders.map((order) => <tr key={order.id}><td className="order-id">{order.id}</td><td>{order.supplier}</td><td>{order.itemCount} 品目</td><td>{order.orderedAt}</td><td><span className={`status-tag ${order.status === "下書き" ? "draft" : ""}`}>{order.status}</span></td></tr>)}
        </tbody></table></div>
        <div className="table-footer">{orders.length} 件の発注</div>
      </section>
    </PageHeader>
  );
}

function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <><div className="page-title"><div><p className="eyebrow">青山一丁目店</p><h1>{title}</h1><p className="muted">{subtitle}</p></div><button className="date-button"><Clock3 size={15} />2026年12月18日 <ChevronDown size={14} /></button></div>{children}</>;
}

function ProductThumb({ category }: { category: string }) {
  const symbols: Record<string, string> = { 青果: "🥬", 鮮魚: "🐟", 精肉: "🥩", 惣菜: "🍱", 日配: "🥛", グロサリー: "🛒" };
  return <span className={`product-thumb ${category}`}>{symbols[category] ?? "📦"}</span>;
}

export default App;
