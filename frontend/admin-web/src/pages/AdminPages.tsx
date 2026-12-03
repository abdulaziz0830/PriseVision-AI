import { useEffect, useState, type SyntheticEvent, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/services/api';

type Product = { id: number; name: string; slug: string; best_price: number | null; offer_count: number };
type User = { id: number; email: string; full_name: string; role: string; is_active: boolean };
type Store = {
  id: number;
  name: string;
  website_url: string;
  is_active: boolean;
  integration_status: string;
};
type Review = {
  id: number;
  source_title: string;
  candidate_product_id: number | null; product: string; reason: string;
  confidence: number;
  status: string;
};
// The caller supplies the API response type for each endpoint.
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
function useLoad<T>(url: string): { data: T[]; error: string; loading: boolean; reload: () => void } {
  const [data, setData] = useState<T[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reload = () => {
    setLoading(true);
    setError('');
    adminApi
      .get<T[]>(url)
      .then((r) => {
        setData(r.data);
      })
      .catch(() => {
        setError('Ma’lumotlarni olish uchun administrator sifatida kiring va API ishlayotganini tekshiring.');
      })
      .finally(() => {
        setLoading(false);
      });
  };
  useEffect(reload, [url]);
  return { data, error, loading, reload };
}

export function AdminDashboardPage(): ReactElement {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    adminApi
      .get<Record<string, number>>('/admin/overview')
      .then((r) => {
        setStats(r.data);
      })
      .catch(() => {
        setError('Dashboard ma’lumotlari uchun admin login talab qilinadi.');
      });
  }, []);
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Platformaning umumiy holati va operatsion ko‘rsatkichlari.</p>
        </div>
        <span className="nr-admin-live">{stats ? 'API ulangan' : error ? 'Aloqa yo‘q' : 'Yuklanmoqda…'}</span>
      </div>
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-stats">
        {[
          ['Mahsulotlar', 'products'],
          ['Foydalanuvchilar', 'users'],
          ['Do‘konlar', 'stores'],
          ['Takliflar', 'offers'],
          ['Matching review', 'pending_matches'],
          ['Integratsiya urinishlari', 'integrations'],
        ].map(([label, key]) => (
          <article key={key}>
            <span>{label}</span>
            <strong>{stats?.[String(key)] ?? '—'}</strong>
            <small>API ma’lumoti</small>
          </article>
        ))}
      </div>
      <div className="nr-admin-panel">
        <h2>Tezkor boshqaruv</h2>
        <div className="nr-admin-shortcuts">
          <Link to="/products">Mahsulotlarni boshqarish →</Link>
          <Link to="/stores">Do‘konlar va integratsiyalar →</Link>
          <Link to="/matching">AI matching tekshiruvi →</Link>
          <Link to="/users">Foydalanuvchilar →</Link>
        </div>
      </div>
      <div className="nr-admin-note">
        Marketplace manbalari hozircha ruxsat etilgan API/feed credential’lari bilan sozlanmagan. Integratsiya
        tugmasi haqiqiy scraping boshlamaydi.
      </div>
    </section>
  );
}

export function AdminProductsPage(): ReactElement {
  const { data, error, loading, reload } = useLoad<Product>('/admin/products');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const create = async (e: SyntheticEvent) => {
    e.preventDefault();
    try {
      await adminApi.post('/admin/products', {
        name,
        slug,
        description,
        category_id: null,
        brand_id: null,
        image_url: '',
        specs_json: '{}',
      });
      setName('');
      setSlug('');
      setDescription('');
      setMessage('Mahsulot yaratildi.');
      reload();
    } catch {
      setMessage('Yaratish amalga oshmadi. Slug takrorlanmaganini tekshiring.');
    }
  };
  const archive = async (id: number) => {
    if (confirm('Mahsulotni arxivlashni tasdiqlaysizmi?')) {
      await adminApi.delete(`/admin/products/${String(id)}`);
      reload();
    }
  };
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>CATALOG MANAGEMENT</span>
          <h1>Mahsulotlar</h1>
          <p>Mahsulot katalogini yaratish va boshqarish.</p>
        </div>
        <button onClick={reload}>Yangilash ↻</button>
      </div>
      <form
        className="nr-admin-form"
        onSubmit={(event) => {
          void create(event);
        }}
      >
        <h2>Yangi mahsulot</h2>
        <input
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          placeholder="Mahsulot nomi"
        />
        <input
          required
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
          }}
          placeholder="unique-slug"
        />
        <input
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
          }}
          placeholder="Tavsif"
        />
        <button>Mahsulot qo‘shish</button>
        {message && <small>{message}</small>}
      </form>
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Mahsulot</th>
              <th>Takliflar</th>
              <th>Eng past narx</th>
              <th>Amal</th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>
                  <strong>{p.name}</strong>
                  <small>{p.slug}</small>
                </td>
                <td>{p.offer_count}</td>
                <td>{p.best_price ? new Intl.NumberFormat('uz-UZ').format(p.best_price) + ' UZS' : '—'}</td>
                <td>
                  <button
                    className="nr-admin-danger"
                    onClick={() => {
                      void archive(p.id).catch(() => {
                        window.alert('Amal bajarilmadi.');
                      });
                    }}
                  >
                    Arxivlash
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Yuklanmoqda...</p>}
      </div>
    </section>
  );
}

export function AdminUsersPage(): ReactElement {
  const { data, error, loading, reload } = useLoad<User>('/admin/users');
  const toggle = async (u: User) => {
    try {
      await adminApi.patch(`/admin/users/${String(u.id)}/status`, null, { params: { active: !u.is_active } });
      reload();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Amal bajarilmadi.');
    }
  };
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>ACCESS CONTROL</span>
          <h1>Foydalanuvchilar</h1>
          <p>Hisoblar va faollik holatini boshqarish.</p>
        </div>
        <button onClick={reload}>Yangilash ↻</button>
      </div>
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Foydalanuvchi</th>
              <th>Email</th>
              <th>Role</th>
              <th>Holat</th>
              <th>Amal</th>
            </tr>
          </thead>
          <tbody>
            {data.map((u) => (
              <tr key={u.id}>
                <td>{u.full_name}</td>
                <td>{u.email}</td>
                <td>
                  <span className="nr-admin-pill">{u.role}</span>
                </td>
                <td>{u.is_active ? 'Faol' : 'Bloklangan'}</td>
                <td>
                  <button
                    onClick={() => {
                      void toggle(u).catch(() => {
                        window.alert('Amal bajarilmadi.');
                      });
                    }}
                  >
                    {u.is_active ? 'Bloklash' : 'Faollashtirish'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Yuklanmoqda...</p>}
      </div>
    </section>
  );
}

export function AdminStoresPage(): ReactElement {
  const { data, error, loading, reload } = useLoad<Store>('/admin/stores');
  const [message, setMessage] = useState('');
  const run = async (id: number) => {
    try {
      const r = await adminApi.post<{ message: string }>(`/admin/integrations/${String(id)}/run`);
      setMessage(r.data.message);
      reload();
    } catch {
      setMessage('Integratsiya so‘rovi bajarilmadi.');
    }
  };
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>MARKETPLACE OPERATIONS</span>
          <h1>Do‘konlar va integratsiyalar</h1>
          <p>Marketplace connector holatlari va ishga tushirish jurnali.</p>
        </div>
        <button onClick={reload}>Yangilash ↻</button>
      </div>
      {message && <div className="nr-admin-note">{message}</div>}
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Do‘kon</th>
              <th>Sayt</th>
              <th>Integratsiya</th>
              <th>Holat</th>
              <th>Amal</th>
            </tr>
          </thead>
          <tbody>
            {data.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.website_url || '—'}</td>
                <td>{s.integration_status}</td>
                <td>{s.is_active ? 'Faol' : 'O‘chiq'}</td>
                <td>
                  <button
                    onClick={() => {
                      void run(s.id).catch(() => {
                        window.alert('Amal bajarilmadi.');
                      });
                    }}
                  >
                    Tekshirish / Run
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Yuklanmoqda...</p>}
      </div>
    </section>
  );
}

export function AdminMatchingPage(): ReactElement {
  const { data, error, loading, reload } = useLoad<Review>('/admin/matching-reviews');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const suggest = async () => {
    try {
      await adminApi.post('/admin/matching/suggest', null, { params: { title } });
      setTitle('');
      setMessage('Nomzodlar tekshiruv navbatiga qo‘shildi.');
      reload();
    } catch {
      setMessage('Takliflarni olishda xato yuz berdi.');
    }
  };
  const review = async (id: number, approved: boolean) => {
    await adminApi.patch(`/admin/matching-reviews/${String(id)}`, null, { params: { approved } });
    reload();
  };
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>AI PRODUCT MATCHING</span>
          <h1>Matching review</h1>
          <p>Ishonchlilik darajasi past yoki tekshiruv talab qiladigan mosliklar.</p>
        </div>
        <button onClick={reload}>Yangilash ↻</button>
      </div>
      <form
        className="nr-admin-form"
        onSubmit={(event) => {
          event.preventDefault();
          void suggest();
        }}
      >
        <label>
          Do‘kondagi mahsulot nomi{' '}
          <input
            required
            minLength={3}
            maxLength={400}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
            }}
            placeholder="Apple iPhone 15 128 GB"
          />
        </label>
        <button>Mos mahsulotlarni topish</button>
        <small role="status">{message}</small>
      </form>
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Source title</th>
              <th>Candidate ID</th>
              <th>Confidence</th>
              <th>Status</th>
              <th>Qaror</th>
            </tr>
          </thead>
          <tbody>
            {data.map((x) => (
              <tr key={x.id}>
                <td>{x.source_title}</td>
                <td>{x.product ?? '—'}<small>{x.reason}</small></td>
                <td>{Math.round(x.confidence * 100)}%</td>
                <td>{x.status}</td>
                <td>
                  {x.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => {
                          void review(x.id, true).catch(() => {
                            window.alert('Amal bajarilmadi.');
                          });
                        }}
                      >
                        Tasdiqlash
                      </button>{' '}
                      <button
                        className="nr-admin-danger"
                        onClick={() => {
                          void review(x.id, false).catch(() => {
                            window.alert('Amal bajarilmadi.');
                          });
                        }}
                      >
                        Rad etish
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Yuklanmoqda...</p>}
      </div>
    </section>
  );
}

export function AdminAuditPage(): ReactElement {
  const { data, error, loading, reload } = useLoad<{
    id: number;
    actor_id: number | null;
    action: string;
    entity_type: string;
    entity_id: string;
    created_at: string;
  }>('/admin/audit-logs');
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>SECURITY & GOVERNANCE</span>
          <h1>Audit log</h1>
          <p>Administrator harakatlari jurnali.</p>
        </div>
        <button onClick={reload}>Yangilash ↻</button>
      </div>
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vaqt</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Entity</th>
              <th>ID</th>
            </tr>
          </thead>
          <tbody>
            {data.map((x) => (
              <tr key={x.id}>
                <td>{new Date(x.created_at).toLocaleString('uz-UZ')}</td>
                <td>{x.actor_id ?? 'System'}</td>
                <td>{x.action}</td>
                <td>{x.entity_type}</td>
                <td>{x.entity_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Yuklanmoqda...</p>}
      </div>
    </section>
  );
}

export function AdminMonitoringPage(): ReactElement {
  const { data, error, loading, reload } = useLoad<{
    id: number;
    product: string;
    store: string;
    price: number;
    currency: string;
    availability: string;
    last_checked_at: string;
  }>('/admin/price-monitoring');
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>PRICE GOVERNANCE</span>
          <h1>Narx monitoring</h1>
          <p>Saqlangan joriy takliflar va oxirgi tekshiruv vaqti.</p>
        </div>
        <button onClick={reload}>Yangilash ↻</button>
      </div>
      {error && <div className="nr-admin-alert">{error}</div>}
      <div className="nr-admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mahsulot</th>
              <th>Do‘kon</th>
              <th>Narx</th>
              <th>Mavjudlik</th>
              <th>Oxirgi tekshiruv</th>
              <th>Amal</th>
            </tr>
          </thead>
          <tbody>
            {data.map((x) => (
              <tr key={x.id}>
                <td>{x.product}</td>
                <td>{x.store}</td>
                <td>
                  {new Intl.NumberFormat('uz-UZ').format(x.price)} {x.currency}
                </td>
                <td>{x.availability}</td>
                <td>{new Date(x.last_checked_at).toLocaleString('uz-UZ')}</td>
                <td>
                  <button
                    onClick={() => {
                      void (async () => {
                        const input = window.prompt('Yangi narx (UZS)', String(x.price));
                        if (input === null) return;
                        const price = Number(input);
                        if (!Number.isSafeInteger(price) || price <= 0) {
                          window.alert('Musbat butun son kiriting.');
                          return;
                        }
                        try {
                          await adminApi.patch(`/admin/offers/${String(x.id)}/price`, null, {
                            params: { price },
                          });
                          reload();
                        } catch {
                          window.alert('Narx saqlanmadi. Qayta urinib ko‘ring.');
                        }
                      })();
                    }}
                  >
                    Narxni tahrirlash
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Yuklanmoqda...</p>}
      </div>
      <div className="nr-admin-note">
        Bu jadval bazada saqlangan takliflarni ko‘rsatadi. Marketplace’dan avtomatik yangilash faqat ruxsat
        etilgan connector sozlangach faollashtiriladi.
      </div>
    </section>
  );
}

export function AdminTaxonomyPage(): ReactElement {
  const { data: categories, error: categoryError } = useLoad<{ id: number; name: string; slug: string }>(
    '/admin/categories',
  );
  const { data: brands, error: brandError } = useLoad<{ id: number; name: string; slug: string }>(
    '/admin/brands',
  );
  return (
    <section className="nr-admin-page">
      <div className="nr-admin-page-head">
        <div>
          <span>CATALOG STRUCTURE</span>
          <h1>Kategoriyalar va brendlar</h1>
          <p>MVP katalog taksonomiyasi.</p>
        </div>
      </div>
      {(categoryError || brandError) && <div className="nr-admin-alert">{categoryError || brandError}</div>}
      <div className="nr-admin-taxonomy">
        <article>
          <h2>Kategoriyalar</h2>
          {categories.map((x) => (
            <p key={x.id}>
              <strong>{x.name}</strong>
              <small>{x.slug}</small>
            </p>
          ))}
        </article>
        <article>
          <h2>Brendlar</h2>
          {brands.map((x) => (
            <p key={x.id}>
              <strong>{x.name}</strong>
              <small>{x.slug}</small>
            </p>
          ))}
        </article>
      </div>
    </section>
  );
}
