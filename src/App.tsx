import { useMemo, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  Package,
  Search,
  ShoppingCart,
  Sparkles,
  Tags,
  X,
} from "lucide-react";
import { approveMarkdown, MarkdownApprovalError, type StoreRole } from "./features/markdown/approval";
import { calculateMarkdown } from "./features/markdown/calculateMarkdown";
import { initialOrders } from "./features/ordering/orders";
import { initialProducts } from "./features/inventory/products";
import { isMarkdownCategory, type Product } from "./features/inventory/types";

type Page = "overview" | "inventory" | "ordering" | "markdown";

const yen = new Intl.NumberFormat("ja-JP");
const pageTitles: Record<Page, string> = {
  overview: "ダッシュボード",
  inventory: "在庫一覧",
  ordering: "発注管理",
  markdown: "値引き提案",
};

function App() {
  const [page, setPage] = useState<Page>("overview");
  const products = initialProducts;
  const [orders, setOrders] = useState(initialOrders);
  const [role, setRole] = useState<StoreRole>("staff");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("すべて");
  const [message, setMessage] = useState("");
  const [approved, setApproved] = useState<string[]>([]);

  const markdownRows = useMemo(
    () =>
      products
        .filter((product) => isMarkdownCategory(product.category))
        .map((product) => ({ product, proposal: calculateMarkdown(product) }))
        .filter(
          (row): row is { product: Product; proposal: NonNullable<ReturnType<typeof calculateMarkdown>> } =>
            row.proposal !== null,
        ),
    [products],
  );

  const visibleProducts = products.filter((product) => {
    const matchesText = product.name.includes(search) || product.id.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "すべて" || product.category === category;
    return matchesText && matchesCategory;
  });

  function showMessage(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3200);
  }

  function handleApproval(product: Product) {
    try {
      approveMarkdown(role);
      setApproved((current) => [...current, product.id]);
      showMessage(`${product.name}の値引き提案を承認しました。`);
    } catch (error) {
      if (error instanceof MarkdownApprovalError) {
        showMessage(error.message);
        return;
      }
      throw error;
    }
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
          <NavButton icon={<Tags size={18} />} active={page === "markdown"} onClick={() => setPage("markdown")}>値引き提案<span className="nav-count">{markdownRows.length}</span></NavButton>
        </nav>
        <div className="sidebar-bottom">
          <button className="side-link"><CircleHelp size={17} />ヘルプ・使い方</button>
          <div className="user-card"><div className="avatar">青</div><div className="user-info"><strong>青山 花子</strong><span>{role === "leader" ? "売場リーダー" : "売場担当者"}</span></div><ChevronDown size={15} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">店舗業務 <span>/</span> {pageTitles[page]}</div>
          <div className="topbar-actions">
            <label className="role-select">表示ロール
              <select aria-label="表示ロール" value={role} onChange={(event) => setRole(event.target.value as StoreRole)}>
                <option value="staff">売場担当者</option>
                <option value="leader">売場リーダー</option>
              </select>
            </label>
            <button className="icon-button" aria-label="通知"><Bell size={18} /><i /></button>
            <div className="avatar avatar-small">青</div>
          </div>
        </header>

        <div className="content">
          {page === "overview" && (
            <Overview
              products={products}
              markdownCount={markdownRows.length - approved.length}
              onOpen={setPage}
              onRole={() => setRole("leader")}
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
          {page === "markdown" && (
            <MarkdownPage rows={markdownRows} approved={approved} onApprove={handleApproval} role={role} />
          )}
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
  markdownCount,
  onOpen,
  onRole,
  orders,
}: {
  products: Product[];
  markdownCount: number;
  onOpen: (page: Page) => void;
  onRole: () => void;
  orders: number;
}) {
  const lowStockCount = products.filter((item) => item.stockQuantity <= 7).length;
  const expiringCount = products.filter(
    (item) => isMarkdownCategory(item.category) && item.daysUntilExpiration <= 1,
  ).length;

  return (
    <>
      <div className="welcome-row">
        <div><p className="eyebrow">2026年12月18日（金）</p><h1>おはようございます、青山さん</h1><p className="muted">本日の店舗状況をお知らせします。</p></div>
        <button className="primary-button" onClick={() => onOpen("markdown")}><Sparkles size={16} />値引き提案を見る</button>
      </div>
      <section className="stats-grid">
        <StatCard label="登録商品数" value={`${products.length}`} unit="品目" icon={<Package />} tone="blue" detail="商品マスタ" />
        <StatCard label="在庫注意" value={`${lowStockCount}`} unit="品目" icon={<Bell />} tone="amber" detail="在庫 7 点以下" />
        <StatCard label="期限が近い生鮮品" value={`${expiringCount}`} unit="品目" icon={<Clock3 />} tone="red" detail="本日・明日期限" />
        <StatCard label="承認待ちの提案" value={`${markdownCount}`} unit="件" icon={<Tags />} tone="green" detail="値引き提案" />
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-heading"><div><h2>期限が近い生鮮品</h2><p>値引き提案の対象を確認できます</p></div><button className="text-button" onClick={() => onOpen("markdown")}>すべて見る <span>→</span></button></div>
          <div className="compact-list">
            {products.filter((item) => isMarkdownCategory(item.category) && item.daysUntilExpiration <= 1).slice(0, 4).map((item) => (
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
      <section className="panel approval-panel">
        <div className="approval-icon"><ClipboardList size={20} /></div>
        <div className="approval-copy"><strong>値引き提案の承認</strong><span>売場リーダーとして提案を確認できます。</span></div>
        <button className="secondary-button" onClick={onRole}>リーダー表示に切り替える</button>
      </section>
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

function MarkdownPage({ rows, approved, onApprove, role }: { rows: { product: Product; proposal: NonNullable<ReturnType<typeof calculateMarkdown>> }[]; approved: string[]; onApprove: (product: Product) => void; role: StoreRole }) {
  const pendingCount = rows.filter(({ product }) => !approved.includes(product.id)).length;
  return (
    <PageHeader title="値引き提案" subtitle="期限が近い生鮮品の値引き提案を確認します">
      <div className="markdown-intro"><div className="intro-icon"><Sparkles size={20} /></div><div><strong>期限と在庫に応じた値引き提案</strong><span>提案内容を確認し、売場リーダーが承認すると値引きが確定します。</span></div><span className="pending-count">{pendingCount} 件 承認待ち</span></div>
      <section className="panel table-panel">
        <div className="section-heading markdown-heading"><div><h2>値引き提案一覧</h2><p>本日・明日期限の生鮮品 {rows.length} 件</p></div><button className="filter-select static-filter">期限が近い順 <ChevronDown size={14} /></button></div>
        {rows.length === 0 ? <div className="empty-state">現在、値引き提案の対象商品はありません。</div> : <div className="table-scroll"><table className="markdown-table"><thead><tr><th>商品</th><th>期限</th><th>在庫</th><th>値引き率</th><th>値引き後（税込）</th><th>状態</th><th></th></tr></thead><tbody>
          {rows.map(({ product, proposal }) => {
            const isApproved = approved.includes(product.id);
            return <tr key={product.id}><td><div className="table-product"><ProductThumb category={product.category} /><div><strong>{product.name}</strong><span>{product.category}・¥{yen.format(product.priceInYen)}</span></div></div></td><td><span className={`expiry-pill ${product.daysUntilExpiration === 0 ? "today" : ""}`}>{product.daysUntilExpiration === 0 ? "本日期限" : "明日期限"}</span></td><td>{product.stockQuantity}{product.unit}</td><td><strong className="discount-rate">{proposal.discountPercent}% OFF</strong></td><td><strong>¥{yen.format(proposal.discountedPriceInYen)}</strong><span className="original-price">¥{yen.format(product.priceInYen)}</span></td><td><span className={`status-tag ${isApproved ? "approved" : "waiting"}`}>{isApproved ? "承認済み" : "承認待ち"}</span></td><td>{isApproved ? <span className="approved-check"><Check size={17} /></span> : <button className={`approve-button${role !== "leader" ? " disabled" : ""}`} onClick={() => onApprove(product)}>{role === "leader" ? "承認する" : "承認"}</button>}</td></tr>;
          })}
        </tbody></table></div>}
        <div className="table-footer">金額は税込表示です。値引き後価格は1円未満を切り捨てています。</div>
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
