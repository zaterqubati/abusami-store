/* طبقة البيانات — زاد ZAAD
   تعمل بوضعين: تجريبي (localStorage) أو حقيقي (Supabase) حسب config.js */
(function () {
  const cfg = window.APP_CONFIG || {};
  const ONLINE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  let sb = null;

  async function client() {
    if (sb) return sb;
    if (!window.supabase) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
        s.onload = res;
        s.onerror = () => rej(new Error('تعذر الاتصال بالإنترنت'));
        document.head.appendChild(s);
      });
    }
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    return sb;
  }
  const chk = r => { if (r.error) throw new Error(r.error.message); return r.data; };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  /* ---------- الوضع التجريبي ---------- */
  const KEY = 'zaad_demo_v5';
  let mem = null;
  function seed() {
    const cats = ['أدوات كتابية', 'دفاتر وكراسات', 'كتب وقصص', 'حقائب مدرسية', 'رسم وفنون', 'مستلزمات المكاتب', 'آلات حاسبة']
      .map((n, i) => ({ id: 'c' + i, name: n, sort: i }));
    const P = (name, ci, price, old, stock, featured, description) =>
      ({ id: uid(), name, category_id: 'c' + ci, price, old_price: old || null, stock, featured: !!featured, active: true, description, image_url: '', created_at: new Date().toISOString() });
    return {
      categories: cats,
      products: [
        P('قلم حبر جاف أزرق (علبة 12)', 0, 1200, 1500, 40, 1, 'أقلام حبر جاف بخط ناعم 1.0 ملم، كتابة سلسة ولون ثابت.'),
        P('قلم رصاص HB مع ممحاة', 0, 150, null, 200, 0, 'قلم رصاص خشبي بجودة عالية مع ممحاة في الطرف.'),
        P('أقلام تحديد فسفورية 6 ألوان', 0, 1800, null, 25, 1, 'ألوان زاهية لا تنفذ من الورق.'),
        P('دفتر 100 ورقة مسطر', 1, 600, null, 120, 1, 'غلاف مقوى وورق أبيض 70 غرام.'),
        P('كراسة رسم A4', 1, 450, null, 60, 0, 'ورق سميك مناسب لألوان الخشب والشمع.'),
        P('دفتر سلك 200 ورقة بخمسة أقسام', 1, 1500, 1800, 30, 0, 'مناسب للجامعة، فواصل ملونة.'),
        P('قصص أطفال مصورة (سلسلة 10 قصص)', 2, 3500, null, 12, 1, 'قصص تربوية مشكولة بالكامل للأطفال من 5 سنوات.'),
        P('حقيبة مدرسية ظهر مقاس كبير', 3, 9500, 11000, 8, 1, 'قماش مقاوم للماء، ظهر مبطن وجيوب جانبية.'),
        P('علبة ألوان خشب 24 لون', 4, 2200, null, 35, 0, 'ألوان ناعمة سهلة البري.'),
        P('ألوان مائية 12 لون مع فرشاة', 4, 1600, null, 0, 0, 'ألوان مائية مركزة للمبتدئين.'),
        P('دباسة مكتبية مع علبة دبابيس', 5, 1400, null, 18, 0, 'دباسة معدنية تثبت حتى 20 ورقة.'),
        P('رزمة ورق تصوير A4 (500 ورقة)', 5, 4800, null, 50, 1, 'ورق 80 غرام مناسب لجميع الطابعات.'),
        P('آلة حاسبة علمية', 6, 6500, 7500, 10, 0, 'آلة حاسبة علمية 240 دالة لطلاب الثانوي والجامعة.')
      ],
      orders: [],
      settings: { id: 1, store_name: 'زاد ZAAD', whatsapp: '967776981131', phone: '', address: 'المنصورة - كابوتا - شارع التسعين', delivery_fee: 500, currency: 'ر.ي', announcement: 'توصيل لجميع أحياء المدينة — اطلب الآن وادفع عند الاستلام' }
    };
  }
  function L() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!mem) mem = seed();
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } }

  /* ---------- تصغير الصور قبل الرفع ---------- */
  function resize(file, max, q) {
    return new Promise((res, rej) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? res(b) : rej(new Error('تعذر معالجة الصورة')), 'image/jpeg', q);
      };
      img.onerror = () => rej(new Error('ملف الصورة غير صالح'));
      img.src = url;
    });
  }
  const toDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });

  const PCOLS = ['name', 'category_id', 'price', 'old_price', 'stock', 'featured', 'active', 'description', 'image_url'];
  const pick = (o, cols) => { const r = {}; cols.forEach(k => { if (k in o) r[k] = o[k]; }); return r; };

  window.DB = {
    online: ONLINE,

    async categories() {
      if (!ONLINE) return [...L().categories].sort((a, b) => a.sort - b.sort);
      return chk(await (await client()).from('categories').select('*').order('sort'));
    },
    async saveCategory(c) {
      if (!ONLINE) {
        const d = L();
        if (c.id) Object.assign(d.categories.find(x => x.id === c.id), c);
        else d.categories.push({ ...c, id: uid() });
        return save();
      }
      const s = await client(), row = pick(c, ['name', 'sort']);
      chk(c.id ? await s.from('categories').update(row).eq('id', c.id) : await s.from('categories').insert(row));
    },
    async deleteCategory(id) {
      if (!ONLINE) { const d = L(); d.categories = d.categories.filter(x => x.id !== id); d.products.forEach(p => { if (p.category_id === id) p.category_id = null; }); return save(); }
      chk(await (await client()).from('categories').delete().eq('id', id));
    },

    async products(all) {
      if (!ONLINE) return L().products.filter(p => all || p.active).sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
      let q = (await client()).from('products').select('*').order('created_at', { ascending: false });
      if (!all) q = q.eq('active', true);
      return chk(await q);
    },
    async saveProduct(p) {
      if (!ONLINE) {
        const d = L();
        if (p.id) Object.assign(d.products.find(x => x.id === p.id), p);
        else d.products.push({ ...p, id: uid(), created_at: new Date().toISOString() });
        return save();
      }
      const s = await client(), row = pick(p, PCOLS);
      chk(p.id ? await s.from('products').update(row).eq('id', p.id) : await s.from('products').insert(row));
    },
    async insertProducts(list) {
      if (!ONLINE) { const d = L(); list.forEach(p => d.products.push({ ...p, id: uid(), created_at: new Date().toISOString() })); return save(); }
      const s = await client();
      for (let i = 0; i < list.length; i += 200) chk(await s.from('products').insert(list.slice(i, i + 200).map(p => pick(p, PCOLS))));
    },
    async deleteProduct(id) {
      if (!ONLINE) { const d = L(); d.products = d.products.filter(x => x.id !== id); return save(); }
      chk(await (await client()).from('products').delete().eq('id', id));
    },

    async settings() {
      if (!ONLINE) return { ...L().settings };
      const r = chk(await (await client()).from('settings').select('*').eq('id', 1).maybeSingle());
      return r || {};
    },
    async saveSettings(st) {
      if (!ONLINE) { Object.assign(L().settings, st); return save(); }
      chk(await (await client()).from('settings').upsert({ ...pick(st, ['store_name', 'whatsapp', 'phone', 'address', 'delivery_fee', 'currency', 'announcement', 'extra']), id: 1 }));
    },

    /* الطلب يمر عبر حساب الزبون (token) */
    async createOrder(o, token) {
      const order = { ...o, order_no: 'ZD-' + Date.now().toString(36).toUpperCase().slice(-6), status: 'new' };
      if (!ONLINE) {
        const d = L(), c = (d.customers || []).find(x => x.token === token);
        if (!c) throw new Error('سجّل الدخول لإتمام الطلب');
        const row = { ...order, customer_id: c.id, customer_name: c.name, phone: c.phone, address: o.address || c.address, id: uid(), created_at: new Date().toISOString() };
        d.orders.unshift(row); if (!c.address && o.address) c.address = o.address; save(); return row;
      }
      const r = await (await client()).rpc('place_order', { p_token: token, p_order: order });
      return chk(r);
    },

    /* ===== حسابات الزبائن ===== */
    async custRegister(phone, name, pass, address) {
      if (!ONLINE) {
        const d = L(); d.customers = d.customers || [];
        const ph = String(phone).replace(/\D/g, '').slice(-9);
        if (ph.length < 9) throw new Error('رقم الجوال غير صحيح');
        if ((name || '').trim().length < 2) throw new Error('اكتب اسمك');
        if ((pass || '').length < 4) throw new Error('كلمة المرور 4 أحرف على الأقل');
        if (d.customers.some(c => c.phone === ph)) throw new Error('هذا الرقم مسجل مسبقاً، سجّل الدخول');
        const c = { id: uid(), phone: ph, name: name.trim(), address: (address || '').trim(), pass, token: uid() + uid() };
        d.customers.push(c); save(); return { token: c.token, name: c.name, phone: c.phone, address: c.address };
      }
      return chk(await (await client()).rpc('customer_register', { p_phone: phone, p_name: name, p_pass: pass, p_address: address || '' }));
    },
    async custLogin(phone, pass) {
      if (!ONLINE) {
        const ph = String(phone).replace(/\D/g, '').slice(-9), c = (L().customers || []).find(x => x.phone === ph && x.pass === pass);
        if (!c) throw new Error('رقم الجوال أو كلمة المرور غير صحيحة');
        return { token: c.token, name: c.name, phone: c.phone, address: c.address };
      }
      return chk(await (await client()).rpc('customer_login', { p_phone: phone, p_pass: pass }));
    },
    async custMe(token) {
      if (!ONLINE) { const c = (L().customers || []).find(x => x.token === token); return c ? { token, name: c.name, phone: c.phone, address: c.address } : null; }
      return chk(await (await client()).rpc('customer_me', { p_token: token }));
    },
    async custUpdate(token, name, address) {
      if (!ONLINE) { const c = (L().customers || []).find(x => x.token === token); if (!c) throw new Error('انتهت الجلسة'); c.name = name || c.name; c.address = address; save(); return { token, name: c.name, phone: c.phone, address: c.address }; }
      return chk(await (await client()).rpc('customer_update', { p_token: token, p_name: name, p_address: address }));
    },
    async custOrders(token) {
      if (!ONLINE) { const c = (L().customers || []).find(x => x.token === token); return c ? L().orders.filter(o => o.customer_id === c.id) : []; }
      return chk(await (await client()).rpc('customer_orders', { p_token: token })) || [];
    },
    async resetCustomerPass(id, pass) {
      if ((pass || '').length < 4) throw new Error('كلمة المرور 4 أحرف على الأقل');
      if (!ONLINE) { const c = (L().customers || []).find(x => x.id === id); if (!c) throw new Error('الزبون غير موجود'); c.pass = pass; c.token = uid() + uid(); save(); return true; }
      return chk(await (await client()).rpc('admin_reset_customer_password', { p_customer_id: id, p_pass: pass }));
    },
    async customers() {
      if (!ONLINE) return (L().customers || []).map(({ pass, token, ...c }) => c);
      return chk(await (await client()).from('customers').select('id,phone,name,address,created_at').order('created_at', { ascending: false }));
    },

    async orders() {
      if (!ONLINE) return [...L().orders];
      return chk(await (await client()).from('orders').select('*').order('created_at', { ascending: false }).limit(500));
    },
    async setOrderStatus(id, status) {
      if (!ONLINE) { L().orders.find(x => x.id === id).status = status; return save(); }
      chk(await (await client()).from('orders').update({ status }).eq('id', id));
    },
    async deleteOrder(id) {
      if (!ONLINE) { const d = L(); d.orders = d.orders.filter(x => x.id !== id); return save(); }
      chk(await (await client()).from('orders').delete().eq('id', id));
    },

    async uploadImage(file, max) {
      if (!ONLINE) return toDataURL(await resize(file, Math.min(max || 500, 700), 0.7));
      const blob = await resize(file, max || 900, 0.82);
      const s = await client(), path = 'p/' + uid() + '.jpg';
      chk(await s.storage.from('products').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
      return s.storage.from('products').getPublicUrl(path).data.publicUrl;
    },

    async signIn(email, password) {
      if (!ONLINE) return true;
      const r = await (await client()).auth.signInWithPassword({ email, password });
      if (r.error) throw new Error('البريد أو كلمة المرور غير صحيحة');
      return true;
    },
    async signOut() { if (ONLINE) await (await client()).auth.signOut(); },
    async user() {
      if (!ONLINE) return { email: 'demo' };
      const r = await (await client()).auth.getSession();
      return r.data.session ? r.data.session.user : null;
    },
    resetDemo() { mem = seed(); save(); }
  };
})();
