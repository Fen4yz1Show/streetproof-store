import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {ShoppingBag, Search, Menu, X, Plus, Trash2, Pencil, LogIn, LogOut, Package, ArrowRight, Instagram, Send} from 'lucide-react';
import './style.css';

const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key):null;
const demo=[
 {id:'demo1',name:'Street Runner',brand:'Nike',price:7490,size:'40–45',description:'Повседневная модель в уличном стиле',image_url:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900',is_active:true},
 {id:'demo2',name:'Classic White',brand:'adidas',price:6990,size:'39–44',description:'Минималистичный дизайн на каждый день',image_url:'https://images.unsplash.com/photo- Adidas?w=900',is_active:true},
 {id:'demo3',name:'Urban Shadow',brand:'Nike',price:8290,size:'40–46',description:'Выразительный силуэт и комфорт',image_url:'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=900',is_active:true}
];
function App(){
 
const [products,setProducts]=useState([]),[cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('streetproof-cart')||'[]')}catch{return []}}),[search,setSearch]=useState(''),[brand,setBrand]=useState('Все'),[loading,setLoading]=useState(true),[notice,setNotice]=useState('');

const [admin,setAdmin]=useState(false),[user,setUser]=useState(null),[loginOpen,setLoginOpen]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[registerOpen,setRegisterOpen]=useState(false),[accountOpen,setAccountOpen]=useState(false),[customerLoginOpen,setCustomerLoginOpen]=useState(false);
 const [orderChannel,setOrderChannel]=useState('telegram');
 const [accountTab,setAccountTab]=useState('orders');
 const [telegramLinkLoading,setTelegramLinkLoading]=useState(false);
const [telegramLinkUrl,setTelegramLinkUrl]=useState('');
 const [deliveryMethod,setDeliveryMethod]=useState('cdek');
const [ordersLoading,setOrdersLoading]=useState(false);
 const [orders,setOrders]=useState([]);
 const [customerOrders,setCustomerOrders]=useState([]);
 const [reviews,setReviews]=useState([]);
const [reviewsLoading,setReviewsLoading]=useState(false);
 const [reviewForm,setReviewForm]=useState({
  name:'',
  rating:5,
  comment:''
});
 const [form,setForm]=useState(null),[checkout,setCheckout]=useState(false),[customer,setCustomer]=useState({name:'',phone:'',city:'',comment:''});
 const [mobileMenu,setMobileMenu]=useState(false);
 const [categoryFilter,setCategoryFilter]=useState('Все');
 const [selectedProduct,setSelectedProduct]=useState(null);
 const [selectedSize,setSelectedSize]=useState('');
 const [selectedImageIndex,setSelectedImageIndex]=useState(0);
 const say=t=>{setNotice(t);setTimeout(()=>setNotice(''),3500)};
 function getProductImages(product) {
  const images = Array.isArray(product?.image_urls)
    ? product.image_urls.filter(Boolean).slice(0, 5)
    : [];

  return images.length
    ? images
    : product?.image_url
      ? [product.image_url]
      : [];
}
 async function load(){if(!supabase){setProducts(demo);setLoading(false);return}const {data,error}=await supabase.from('products').select('*').eq('is_active',true).order('created_at',{ascending:false});if(error){say('Не удалось загрузить каталог: '+error.message);setProducts(demo)}else setProducts(data||[]);setLoading(false)}async function loadOrders() {
  if (!supabase || !admin) return;

  setOrdersLoading(true);

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    say('Не удалось загрузить заказы: ' + error.message);
  } else {
    setOrders(data || []);
  }

  setOrdersLoading(false);
}
 async function loadCustomerOrders(){
  if(!supabase || !user || admin) return;

  setOrdersLoading(true);

  const {data,error}=await supabase
    .from('orders')
    .select('*')
    .eq('user_id',user.id)
    .order('created_at',{ascending:false});

  if(error){
    say('Не удалось загрузить твои заказы: '+error.message);
  } else {
    setCustomerOrders(data||[]);
  }

  setOrdersLoading(false);
}
 async function loadReviews() {
  if (!supabase) return;

  setReviewsLoading(true);

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    say('Не удалось загрузить отзывы: ' + error.message);
  } else {
    setReviews(data || []);
  }

  setReviewsLoading(false);
}
 async function submitReview(e) {
  e.preventDefault();

  if (!supabase) return say('База данных не подключена');

  const { error } = await supabase
    .from('reviews')
    .insert({
      customer_name: reviewForm.name.trim(),
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment.trim()
    });

  if (error) {
    say('Не удалось отправить отзыв: ' + error.message);
    return;
  }

  setReviewForm({
    name: '',
    rating: 5,
    comment: ''
  });

  say('Спасибо! Отзыв отправлен на модерацию.');
}
 async function updateReviewStatus(id, is_approved) {
  const { error } = await supabase
    .from('reviews')
    .update({ is_approved })
    .eq('id', id);

  if (error) {
    say('Не удалось изменить отзыв: ' + error.message);
    return;
  }

  setReviews(old =>
    old.map(review =>
      review.id === id
        ? { ...review, is_approved }
        : review
    )
  );

  say(is_approved ? 'Отзыв опубликован!' : 'Отзыв скрыт!');
}
 async function deleteReview(id) {
  if (!window.confirm('Удалить этот отзыв без возможности восстановления?')) {
    return;
  }

  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', id);

  if (error) {
    say('Не удалось удалить отзыв: ' + error.message);
    return;
  }

  setReviews(old => old.filter(review => review.id !== id));
  say('Отзыв удалён');
}
 useEffect(()=>{load();if(supabase){supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null));return()=>subscription.unsubscribe()}},[]);
 useEffect(()=>{
  if(!supabase||!user){
    setAdmin(false);
    return;
  }
  supabase.rpc('is_store_admin')
    .then(({data,error})=>{
      if(error){
        console.error('Admin check error:',error);
        setAdmin(false);
      } else {
        setAdmin(data === true);
      }
    });
},[user]);
 useEffect(()=>{
  if(admin) loadOrders();
},[admin]);
 useEffect(()=>{
  localStorage.setItem('streetproof-cart',JSON.stringify(cart));
},[cart]);
 useEffect(()=>{
  if(user && !admin) loadCustomerOrders();
  else setCustomerOrders([]);
},[user,admin]);

useEffect(()=>{
  loadReviews();
},[admin]);
 useEffect(()=>{
  setSelectedImageIndex(0);
},[selectedProduct]);
 const visible=useMemo(()=>products.filter(p=>(brand==='Все'||p.brand===brand)&&(categoryFilter==='Все'||(p.category||'Кроссовки')===categoryFilter)&&(`${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()))),[products,brand,categoryFilter,search]);
 const total=cart.reduce((s,p)=>s+Number(p.price)*p.qty,0),count=cart.reduce((s,p)=>s+p.qty,0);
 const approvedReviews = reviews.filter(r => r.is_approved);
const averageRating = approvedReviews.length
  ? (approvedReviews.reduce((sum, r) => sum + Number(r.rating), 0) / approvedReviews.length).toFixed(1)
  : '0.0';
 
const reviewCount = approvedReviews.length;
 const selectedProductImages = selectedProduct
  ? (
      Array.isArray(selectedProduct.image_urls) &&
      selectedProduct.image_urls.filter(Boolean).length > 0
        ? selectedProduct.image_urls.filter(Boolean).slice(0, 5)
        : selectedProduct.image_url
          ? [selectedProduct.image_url]
          : []
    )
  : [];
 function getProductSizes(value) {
  return String(value || '').split(/[;,]+/).flatMap(part => {
    const range = part.match(/^\s*(\d+)\s*[-–—]\s*(\d+)\s*$/);

    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);

      return Array.from(
        { length: Math.abs(end - start) + 1 },
        (_, i) => String(Math.min(start, end) + i)
      );
    }

    return part.match(/\d+/g) || [];
  });
}
function add(p, size){
  if (!size) {
    say('Сначала выбери размер');
    return;
  }

  setCart(old=>{
    const found=old.find(x=>x.id===p.id && x.size===size);

    return found
      ? old.map(x=>x.id===p.id && x.size===size
          ? {...x,qty:x.qty+1}
          : x)
      : [...old,{...p,size,qty:1}];
  });

  say('Добавлено в корзину');
}
 async function signIn(e){
  e.preventDefault();

  if(!supabase) return say('Сначала подключим Supabase в настройках проекта');

  const {error}=await supabase.auth.signInWithPassword({email,password});

  if(error){
    say(error.message);
  } else {
    setLoginOpen(false);
    setPassword('');
    say('Вход выполнен');
  }
}
 async function signUp(e){
  e.preventDefault();

  if(!supabase) return say('Supabase не подключён');

  const {error}=await supabase.auth.signUp({
    email,
    password
  });

  if(error){
    say('Ошибка регистрации: '+error.message);
  } else {
    setRegisterOpen(false);
    setPassword('');
    say('Регистрация успешна! Проверь почту для подтверждения.');
  }
}
 async function customerSignIn(e){
  e.preventDefault();

  if(!supabase) return say('Supabase не подключён');

  const {error}=await supabase.auth.signInWithPassword({
    email,
    password
  });

  if(error){
    say('Ошибка входа: '+error.message);
  } else {
    setCustomerLoginOpen(false);
    setPassword('');
    say('Вход выполнен!');
  }
}

async function createTelegramLink() {
  if (!supabase || !user) {
    return say('Сначала войди в аккаунт покупателя');
  }

  setTelegramLinkLoading(true);

  try {
    const token = crypto.randomUUID();

    const expiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    ).toISOString();

    const { error } = await supabase
      .from('telegram_link_codes')
      .insert({
        user_id: user.id,
        token,
        expires_at: expiresAt
      });

    if (error) {
      say('Не удалось создать ссылку: ' + error.message);
      return;
    }

    setTelegramLinkUrl(
      `https://t.me/StreetProofNotifyBot?start=${token}`
    );

    say('Ссылка создана! Открой её в Telegram.');
  } catch (error) {
    say('Ошибка создания ссылки: ' + error.message);
  } finally {
    setTelegramLinkLoading(false);
  }
}
 async function customerSignOut(){
  const {error}=await supabase.auth.signOut();

  if(error){
    say('Не удалось выйти: '+error.message);
    return;
  }

  setAccountOpen(false);
  setUser(null);
  setEmail('');
  setPassword('');
  say('Ты вышел из аккаунта');
}

async function signOut(){
  const {error}=await supabase.auth.signOut();

  if(error){
    say('Не удалось выйти: '+error.message);
    return;
  }

  setAdmin(false);
  setUser(null);
  setPassword('');
  say('Ты вышел из админки');
}

async function saveProduct(e) {
  e.preventDefault();

  if (!supabase) {
    return say('Подключите Supabase');
  }

  const currentImages = (
    Array.isArray(form.image_urls) && form.image_urls.length > 0
      ? form.image_urls
      : (form.image_url ? [form.image_url] : [])
  ).filter(Boolean);

  const newFiles = Array.from(form.newImages || []);

  if (currentImages.length + newFiles.length > 5) {
    return say('Можно добавить максимум 5 фотографий');
  }

  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  };

  for (const file of newFiles) {
    if (!allowedTypes[file.type]) {
      return say('Используй JPG, PNG или WEBP');
    }

    if (file.size > 5 * 1024 * 1024) {
      return say('Размер одной фотографии не должен превышать 5 МБ');
    }
  }

  const payload = {
    name: form.name,
    brand: form.brand,
    category: form.category || 'Кроссовки',
    price: Number(form.price),
    size: form.size,
    description: form.description,
    is_active: true
  };

  let productId = form.id;

  try {
    if (!productId) {
      const { data, error } = await supabase
        .from('products')
        .insert({
          ...payload,
          image_url: currentImages[0] || '',
          image_urls: currentImages
        })
        .select('id')
        .single();

      if (error) throw error;

      productId = data.id;
    }

    const uploadedImages = [];

    for (const file of newFiles) {
      const extension = allowedTypes[file.type];
      const filePath = `${productId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase
        .storage
        .from('product-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type
        });

      if (uploadError) throw uploadError;

      const { data } = supabase
        .storage
        .from('product-images')
        .getPublicUrl(filePath);

      uploadedImages.push(data.publicUrl);
    }

    const finalImages = [
      ...currentImages,
      ...uploadedImages
    ];

    const { error: updateError } = await supabase
      .from('products')
      .update({
        ...payload,
        image_urls: finalImages,
        image_url: finalImages[0] || ''
      })
      .eq('id', productId);

    if (updateError) throw updateError;

    setForm(null);
    await load();

    say('Товар и фотографии успешно сохранены!');

  } catch (error) {
    console.error('Product save error:', error);
    say('Ошибка сохранения: ' + error.message);
  }
}

async function deleteProduct(id){
  if(!confirm('Удалить этот товар?')) return;

  const {error}=await supabase.from('products').delete().eq('id',id);

  if(error){
    say(error.message);
  } else {
    load();
    say('Товар удалён');
  }
}

async function updateOrderStatus(id, status) {
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id);

  if (error) {
    say('Не удалось изменить статус: ' + error.message);
    return;
  }

  setOrders(old =>
    old.map(order =>
      order.id === id ? { ...order, status } : order
    )
  );

  const { data, error: notificationError } =
    await supabase.functions.invoke(
      'notify-order-status',
      {
        body: { order_id: id }
      }
    );

  if (notificationError) {
    console.error('Notification error:', notificationError);
    say('Статус обновлён, но уведомление не отправлено');
    return;
  }

  if (data?.sent) {
    say('Статус обновлён! Уведомление отправлено в Telegram.');
  } else {
    say('Статус обновлён. Telegram уведомление не отправлено: ' + (data?.reason || 'Неизвестная причина'));
  }
}
 
async function sendOrder(e) {
  e.preventDefault();

  if (!supabase) {
    return say('Подключите базу данных перед приёмом заказов');
  }

  if (cart.length === 0) {
    return say('Корзина пуста');
  }

  const orderId = crypto.randomUUID();

  const items = cart.map(p => ({
    product_id: p.id,
    name: p.name,
    price: Number(p.price),
    size: p.size,
    qty: p.qty
  }));

  const { error } = await supabase
    .from('orders')
    .insert({
      id: orderId,
      user_id: user?.id || null,
      customer_name: customer.name,
contact: customer.phone,
delivery_address: customer.city,
phone: customer.phone,
city: customer.city,
comment: customer.comment,
delivery_method: deliveryMethod,
items,
total,
status: 'new'
});

  if (error) {
    say('Не удалось отправить заказ: ' + error.message);
    return;
  }

 const orderNumber = orderId.slice(0, 8).toUpperCase();

const deliveryLabel = ({
  cdek: 'СДЭК',
  russian_post: 'Почта России',
  yandex: 'Яндекс Доставка'
})[deliveryMethod] || 'Не выбран';

const message =
  `Здравствуйте! Хочу подтвердить заказ StreetProof №${orderNumber}.\n\n` +
  `Имя: ${customer.name}\n` +
  `Телефон: ${customer.phone}\n` +
  `Город: ${customer.city}\n` +
  `Доставка: ${deliveryLabel}\n` +
  `Комментарий: ${customer.comment || 'Нет'}\n\n` +
  `Состав заказа:\n` +
  items.map(p =>
    `${p.name} — размер ${p.size || 'не указан'}, ${p.qty} шт. × ${p.price} ₽`
  ).join('\n') +
  `\n\nИтого: ${total.toLocaleString('ru-RU')} ₽`;

  setCheckout(false);

  if (orderChannel === 'telegram') {

    window.location.href =
      'https://t.me/narcissistic666?text=' + encodeURIComponent(message);

  } else {

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Буфер обмена недоступен');
      }

      await navigator.clipboard.writeText(message);

    } catch (error) {
      window.prompt(
        'Скопируй текст заказа и отправь его во ВКонтакте:',
        message
      );
    }

    window.location.href = 'https://vk.ru/bs_seller1';
  }
}

 
return <><header><a className="logo" href="#home">STREET<span>PROOF</span><i>®</i></a><nav><a href="#catalog">Каталог</a><a href="#about">О магазине</a><a href="#reviews">Отзывы</a><a href="#contacts">Контакты</a></nav><div className="head-actions">{admin?<button className="iconbtn" onClick={signOut} title="Выйти из админки"><LogOut/></button>:user?<button className="iconbtn" onClick={()=>setAccountOpen(true)}>Мой аккаунт</button>:<><button className="iconbtn" onClick={()=>setCustomerLoginOpen(true)}>Войти</button><button className="iconbtn" onClick={()=>setRegisterOpen(true)}>Регистрация</button><button className="iconbtn" onClick={()=>setLoginOpen(true)} title="Вход администратора"><LogIn/></button></>}<button className="cartbtn" onClick={()=>document.getElementById('cart').scrollIntoView({behavior:'smooth'})}><ShoppingBag/> Корзина <b>{count}</b></button><button className="iconbtn mobile" onClick={()=>setMobileMenu(!mobileMenu)}><Menu/></button></div></header>

{mobileMenu&&<div className="mobilelinks"><a href="#catalog" onClick={()=>setMobileMenu(false)}>Каталог</a><a href="#about" onClick={()=>setMobileMenu(false)}>О магазине</a><a href="#reviews" onClick={()=>setMobileMenu(false)}>Отзывы</a><a href="#contacts" onClick={()=>setMobileMenu(false)}>Контакты</a></div>}
 <main id="home"><section className="hero hero-smoke">
  <div className="hero-smoke-layer" aria-hidden="true">

  <svg className="smoke-filter-defs" xmlns="http://www.w3.org/2000/svg">
    <filter id="streetproofSmokeFilter" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.012 0.035"
        numOctaves="3"
        seed="8"
        result="noise"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="noise"
        scale="35"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>

  <div className="smoke-cloud smoke-cloud-back"></div>
  <div className="smoke-cloud smoke-cloud-front"></div>
  <div className="smoke-wisp smoke-wisp-one"></div>
  <div className="smoke-wisp smoke-wisp-two"></div>

</div>

  <div className="hero-copy hero-copy-smoke">
    <div className="eyebrow">YOUR STYLE. YOUR RULES.</div>

    <h1>
      OWN THE<br/>
      <span>STREET.</span>
    </h1>

    <p>
      Кроссовки, которые подчёркивают твой стиль.
      Выбирай свою пару и двигайся по-своему.
    </p>

    <a className="primary" href="#catalog">
      Смотреть каталог <ArrowRight size={18}/>
    </a>

    <div className="perks">
      <span>Доставка по России</span>
      <span>Поддержка онлайн</span>
      <span>Удобный заказ</span>
    </div>
  </div>

  <div className="hero-crown">
    <svg viewBox="0 0 360 260" xmlns="http://www.w3.org/2000/svg">

  {/* Красная основа и контур */}
  <path
    d="M32 68 L105 119 L135 22 L180 105
       L225 22 L255 119 L328 68
       L288 207 L72 207 Z"
    fill="#ef233c"
    stroke="#ef233c"
    strokeWidth="5"
    strokeLinejoin="miter"
  />

  {/* Белая внутренняя часть */}
  <path
    d="M54 88 L112 128 L136 48 L180 125
       L224 48 L248 128 L306 88
       L274 185 L86 185 Z"
    fill="#f5f5f5"
    stroke="#ffffff"
    strokeWidth="3"
    strokeLinejoin="miter"
  />

  {/* Красные широкие кистевые элементы */}
  <path
    d="M112 130 L136 48 L158 132 L137 151 Z"
    fill="#ef233c"
  />

  <path
    d="M202 132 L224 48 L248 130 L223 151 Z"
    fill="#ef233c"
  />

  {/* Широкая красная основа */}
  <path
    d="M75 163 L285 163 L272 207 L88 207 Z"
    fill="#ef233c"
  />

  {/* Белый кистевой штрих */}
  <path
    d="M99 175 L261 175"
    stroke="#ffffff"
    strokeWidth="7"
    strokeLinecap="square"
    fill="none"
  />

  {/* Красные мазки по краям */}
  <path
    d="M18 94 L43 109 L55 105 L34 88 Z"
    fill="#ef233c"
  />

  <path
    d="M315 111 L340 94 L347 102 L325 120 Z"
    fill="#ef233c"
  />

  {/* Лёгкие брызги краски */}
  <path d="M52 47 L61 39 L65 52 L56 57 Z" fill="#ef233c"/>
  <path d="M291 43 L304 38 L299 51 L290 54 Z" fill="#ef233c"/>
  <path d="M35 145 L44 138 L48 148 L39 154 Z" fill="#ef233c"/>
  <path d="M319 151 L330 145 L327 157 L316 160 Z" fill="#ef233c"/>

</svg>

    <div className="hero-crown-caption">
      STREETPROOF / OWN YOUR STYLE
    </div>
  </div>
</section>
 <section id="catalog" className="catalog"><div className="section-head"><div><div className="eyebrow">FIND YOUR PAIR</div><h2>КАТАЛОГ<span>.</span></h2></div><div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Поиск модели..."/></div></div><div className="filters">{['Все','Nike','adidas','Другие'].map(x=><button className={brand===x?'selected':''} onClick={()=>setBrand(x)} key={x}>{x}</button>)}</div><div className="filters category-filters">
  {['Все','Кроссовки','Футболки','Худи','Аксессуары'].map(x=>
    <button
      className={categoryFilter===x?'selected':''}
      onClick={()=>setCategoryFilter(x)}
      key={x}
    >
      {x}
    </button>
  )}
</div>
 {loading?<p className="empty">Загружаем каталог...</p>:visible.length===0?<p className="empty">Пока нет товаров. Загляни позже!</p>:<div className="grid">{visible.map(p=><article
  className="product"
  key={p.id}
  onClick={()=>{setSelectedProduct(p);setSelectedSize('')}}
  style={{cursor:'pointer'}}
>
  <div className="product-img">
    <img
      src={p.image_url||'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900'}
      alt={p.name}
    />
    <span>В НАЛИЧИИ</span>
  </div>

  <div className="product-info">
    <small className="product-brand">{p.brand}</small>

    <h3>{p.name}</h3>

    <p>{p.description||'Уличный стиль на каждый день'}</p>

    <small>Размеры: {p.size||'уточняйте'}</small>

    <div className="product-price-label">ЦЕНА</div>

    <div className="product-bottom">
      <b>{Number(p.price).toLocaleString('ru-RU')} ₽</b>
    </div>

    <div className="product-shipping">
      БЫСТРАЯ ОТПРАВКА
    </div>

    <button
      className="product-view"
      onClick={e=>{
        e.stopPropagation();
        setSelectedProduct(p);
      }}
    >
      СМОТРЕТЬ ТОВАР
    </button>

    <button
  onClick={e=>{
    e.stopPropagation();
    setSelectedProduct(p);
    setSelectedSize('');
  }}
>
  В корзину <Plus size={16}/>
</button>

    {admin&&<div className="admin-tools">
      <button onClick={e=>{
        e.stopPropagation();
        setForm(p);
      }}>
        <Pencil size={15}/> Изменить
      </button>

      <button onClick={e=>{
        e.stopPropagation();
        deleteProduct(p.id);
      }}>
        <Trash2 size={15}/> Удалить
      </button>
    </div>}
  </div>
</article>)}</div>}
 {admin&&<button className="add-product" onClick={()=>setForm({name:'',brand:'Nike',price:'',size:'',description:'',image_url:''})}><Plus/> Добавить товар</button>}{admin&&<button
  className="add-product"
  onClick={()=>document.getElementById('admin-orders').scrollIntoView({behavior:'smooth'})}
>
  Заказы
</button>}</section>
 
 
{admin&&<section id="admin-orders" className="cart-section">
  <div className="eyebrow">ADMIN PANEL</div>
  <h2>УПРАВЛЕНИЕ ЗАКАЗАМИ<span>.</span></h2>

  <button className="add-product" onClick={loadOrders}>
    Обновить заказы
  </button>

  {ordersLoading ? <p className="empty">Загружаем заказы...</p> :
  orders.length===0 ? <p className="empty">Пока заказов нет.</p> :
  <div className="admin-orders-table-wrap">
    <table className="admin-orders-table">
      <thead>
        <tr>
          <th>Номер</th>
          <th>Покупатель</th>
          <th>Сумма</th>
          <th>Дата</th>
          <th>Статус</th>
          <th>Детали</th>
        </tr>
      </thead>
      <tbody>
        {orders.map(order=><tr key={order.id}>
          <td>#{order.id.slice(0,8).toUpperCase()}</td>
          <td>{order.customer_name}</td>
          <td>{Number(order.total).toLocaleString('ru-RU')} ₽</td>
          <td>{new Date(order.created_at).toLocaleDateString('ru-RU')}</td>
          <td>
            <select
              className="order-status-select"
              value={order.status||'new'}
              onChange={e=>updateOrderStatus(order.id,e.target.value)}
            >
              <option value="new">Новый</option>
              <option value="confirmed">Подтверждён</option>
              <option value="awaiting_payment">Ожидает оплаты</option>
              <option value="paid">Оплачен</option>
              <option value="shipped">Отправлен</option>
              <option value="delivered">Доставлен</option>
              <option value="cancelled">Отменён</option>
            </select>
          </td>
          <td>
            <details className="order-details">
              <summary>Подробнее</summary>
              <div className="order-details-content">
                <p><b>Телефон:</b> {order.phone||order.contact}</p>
                <p><b>Город:</b> {order.city||order.delivery_address}</p>
               <p>
  <b>Способ доставки:</b>{' '}
  {({
    cdek: 'СДЭК',
    russian_post: 'Почта России',
    yandex: 'Яндекс Доставка'
  }[order.delivery_method] || 'Не выбран')}
</p>
                <p><b>Комментарий:</b> {order.comment||'Нет'}</p>
                <p><b>Состав заказа:</b></p>
                {(order.items||[]).map((item,i)=>
                  <p key={i}>{item.name} — размер {item.size || 'не указан'} — {item.qty} шт. × {item.price} ₽</p>
                )}
                <p><b>Дата:</b> {new Date(order.created_at).toLocaleString('ru-RU')}</p>
              </div>
            </details>
          </td>
        </tr>)}
      </tbody>
    </table>
  </div>}
</section>}
 {admin&&<section id="admin-reviews" className="cart-section">
  <div className="eyebrow">ADMIN PANEL</div>
  <h2>МОДЕРАЦИЯ ОТЗЫВОВ<span>.</span></h2>

  <button className="add-product" onClick={loadReviews}>
    Обновить отзывы
  </button>

  {reviewsLoading ? <p className="empty">Загружаем отзывы...</p> :
  reviews.length===0 ? <p className="empty">Пока отзывов нет.</p> :
  <div className="reviews-list">
    {reviews.map(review=>
      <div className="review-card" key={review.id}>
        <b>{review.customer_name}</b>

        <div className="review-stars">
          {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}
        </div>

        <p>{review.comment}</p>

        <small>
          {new Date(review.created_at).toLocaleString('ru-RU')}
        </small>

        <p>
          Статус: {review.is_approved ? 'Опубликован' : 'Ожидает одобрения'}
        </p>

        <div className="admin-tools">
          {!review.is_approved&&
            <button onClick={()=>updateReviewStatus(review.id,true)}>
              Одобрить
            </button>
          }

          {review.is_approved&&
            <button onClick={()=>updateReviewStatus(review.id,false)}>
              Скрыть
            </button>
          }

          <button onClick={()=>deleteReview(review.id)}>
            <Trash2 size={15}/> Удалить
          </button>
        </div>
      </div>
    )}
  </div>}
</section>}

<section id="cart" className="cart-section">
<div><div className="eyebrow">READY TO CHECK OUT?</div><h2>ТВОЯ КОРЗИНА<span>.</span></h2></div>
{cart.length===0?<p className="empty">Корзина пока пуста. Выбери свою пару в каталоге.</p>:<><div className="cart-list">{cart.map(p=><div className="cart-row" key={`${p.id}-${p.size}`}><img src={p.image_url} alt=""/><div><b>{p.name}</b><small>{p.price} ₽ · Размер: {p.size || 'Не выбран'} · Количество: {p.qty}</small></div><button onClick={()=>setCart(c=>c.filter(x=>!(x.id===p.id && x.size===p.size)))}><Trash2/></button></div>)}</div><div className="cart-total">Итого: <b>{total.toLocaleString('ru-RU')} ₽</b></div><button className="primary" onClick={()=>setCheckout(true)}>Оформить заказ <ArrowRight size={18}/></button></>}
</section>
  <section id="about" className="about">
  <div>
    <div className="eyebrow">ABOUT STREETPROOF</div>
    <h2>СТИЛЬ — ЭТО<br/><span>ТВОЙ ВЫБОР.</span></h2>
  </div>
  <p>
    StreetProof — онлайн-каталог для тех, кто выбирает уличный стиль.
    Изучай модели, добавляй понравившиеся пары в корзину и оставляй заявку на заказ.
  </p>
</section>

<section id="reviews" className="reviews-section">
  <div className="eyebrow">CUSTOMER FEEDBACK</div>
  <h2>ОТЗЫВЫ ПОКУПАТЕЛЕЙ<span>.</span></h2>
 

  <div className="reviews-summary">
    <div className="reviews-summary-score">
      {averageRating}<span>/5</span>
    </div>

    <div className="review-stars">
      {'★'.repeat(Math.round(Number(averageRating)))}
      {'☆'.repeat(5-Math.round(Number(averageRating)))}
    </div>

    <p>
      {reviewCount} {
        reviewCount===1 ? 'отзыв' :
        reviewCount>=2 && reviewCount<=4 ? 'отзыва' : 'отзывов'
      }
    </p>
  </div>

  <form className="review-form" onSubmit={submitReview}>
    <h3>Оставить отзыв</h3>

    <input
      type="text"
      placeholder="Твоё имя"
      value={reviewForm.name}
      onChange={e=>setReviewForm({...reviewForm,name:e.target.value})}
      required
      maxLength={120}
    />

    <select
      value={reviewForm.rating}
      onChange={e=>setReviewForm({...reviewForm,rating:e.target.value})}
    >
      <option value="5">★★★★★ — Отлично</option>
      <option value="4">★★★★ — Хорошо</option>
      <option value="3">★★★ — Нормально</option>
      <option value="2">★★ — Плохо</option>
      <option value="1">★ — Очень плохо</option>
    </select>

    <textarea
      placeholder="Расскажи о покупке..."
      value={reviewForm.comment}
      onChange={e=>setReviewForm({...reviewForm,comment:e.target.value})}
      required
      minLength={3}
      maxLength={2000}
    />

    <button className="primary" type="submit">
      Отправить отзыв
    </button>
  </form>

  <div className="reviews-list">
    {reviewsLoading ? <p>Загружаем отзывы...</p> :
    reviews.filter(r=>r.is_approved).length===0
      ? <p className="empty">Пока отзывов нет.</p>
      : reviews.filter(r=>r.is_approved).map(r=>
        <div className="review-card" key={r.id}>
          <div className="review-author">
  <b>{r.customer_name}</b>
  <span className="review-badge">ПОКУПАТЕЛЬ</span>
</div>
          <div className="review-stars">
            {'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}
          </div>
          <p>{r.comment}</p>
          <small>{new Date(r.created_at).toLocaleDateString('ru-RU')}</small>
        </div>
      )
    }
  </div>
</section>
</main>
<footer id="contacts" className="site-footer">
  <div className="footer-inner">

    <div className="footer-brand">
      <a className="logo" href="#home">
        STREET<span>PROOF</span><i>®</i>
      </a>
      <p>Твой стиль. Твои правила.</p>
    </div>

    <div className="footer-contact-heading">
      <div className="eyebrow">STAY CONNECTED</div>
      <h2>ВСЕГДА НА СВЯЗИ<span>.</span></h2>
      <p>Есть вопросы? Напиши нам. Мы поможем с выбором и заказом.</p>
    </div>

    <div className="footer-contact-grid">

      <a
        className="footer-contact-card footer-telegram"
        href="https://t.me/narcissistic666"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div className="footer-contact-symbol">
          <Send size={25}/>
        </div>

        <div className="footer-contact-info">
          <span>TELEGRAM</span>
          <strong>Написать в Telegram</strong>
          <small>@narcissistic666</small>
        </div>

        <ArrowRight className="footer-contact-arrow" size={22}/>
      </a>

      <a
        className="footer-contact-card footer-vk"
        href="https://vk.ru/bs_seller1"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div className="footer-contact-symbol footer-vk-symbol">
          VK
        </div>

        <div className="footer-contact-info">
          <span>ВКОНТАКТЕ</span>
          <strong>Написать ВКонтакте</strong>
          <small>bs_seller1</small>
        </div>

        <ArrowRight className="footer-contact-arrow" size={22}/>
      </a>

    </div>

    <div className="footer-bottom">
      <small>© 2027 STREETPROOF</small>
      <span>YOUR STYLE. YOUR RULES.</span>
    </div>

  </div>
</footer>

{notice&&<div className="toast">{notice}</div>}
{selectedProduct&&<div className="overlay" onClick={()=>setSelectedProduct(null)}>
  <div className="modal product-page" onClick={e=>e.stopPropagation()}>

    <button className="close" onClick={()=>setSelectedProduct(null)}>
      <X/>
    </button>

    <div className="product-page-grid">

      <div className="product-gallery">

  <div className="product-main-image">

    {selectedProductImages.length > 0 ? (
      <img
        src={selectedProductImages[selectedImageIndex] || selectedProductImages[0]}
        alt={selectedProduct.name}
      />
    ) : (
      <div className="product-image-empty">
        ФОТОГРАФИЯ НЕ ДОСТУПНА
      </div>
    )}

    {selectedProductImages.length > 1 && (
      <>
        <button
          type="button"
          className="product-gallery-arrow product-gallery-prev"
          aria-label="Предыдущее фото"
          onClick={()=>{
            setSelectedImageIndex(current =>
              (current - 1 + selectedProductImages.length) %
              selectedProductImages.length
            );
          }}
        >
          ‹
        </button>

        <button
          type="button"
          className="product-gallery-arrow product-gallery-next"
          aria-label="Следующее фото"
          onClick={()=>{
            setSelectedImageIndex(current =>
              (current + 1) % selectedProductImages.length
            );
          }}
        >
          ›
        </button>
      </>
    )}

    {selectedProductImages.length > 1 && (
      <span className="product-gallery-counter">
        {selectedImageIndex + 1} / {selectedProductImages.length}
      </span>
    )}

  </div>

  {selectedProductImages.length > 1 && (
    <div className="product-thumbnails">

      {selectedProductImages.map((image,index)=>(
        <button
          type="button"
          key={image + index}
          className={
            selectedImageIndex === index
              ? 'product-thumbnail active'
              : 'product-thumbnail'
          }
          onClick={()=>setSelectedImageIndex(index)}
        >
          <img
            src={image}
            alt={`Фото ${index + 1}`}
          />
        </button>
      ))}

    </div>
  )}

  <div className="gallery-caption">
    STREETPROOF / КОЛЛЕКЦИЯ КРОССОВОК
  </div>

</div>

      <div className="product-page-info">

        <div className="product-page-brand">
          {selectedProduct.brand}
        </div>

        <h1>{selectedProduct.name}</h1>

        <p className="product-page-description">
          {selectedProduct.description||'Уличный стиль на каждый день'}
        </p>

        <div className="product-page-divider"></div>

        <div className="product-page-price-label">
          ЦЕНА
        </div>

        <div className="product-page-price">
          {Number(selectedProduct.price).toLocaleString('ru-RU')} ₽
        </div>

        <div className="product-page-divider"></div>

        <div className="product-page-size-select">
  <span>ВЫБЕРИ РАЗМЕР (EU)</span>

  <div className="size-options">
    {getProductSizes(selectedProduct.size).map(size=>(
      <button
        type="button"
        key={size}
        className={selectedSize===size?'size-option active':'size-option'}
        onClick={()=>setSelectedSize(size)}
      >
        {size}
      </button>
    ))}
  </div>

  {getProductSizes(selectedProduct.size).length===0&&(
    <p>Размеры уточняйте у менеджера</p>
  )}
</div>

        <button
  className="product-page-buy"
  onClick={()=>{
    add(selectedProduct, selectedSize);
    if (selectedSize) setSelectedProduct(null);
  }}
>
          ДОБАВИТЬ В КОРЗИНУ
        </button>

        <div className="product-page-note">
          STREETPROOF — ТВОЙ УЛИЧНЫЙ СТИЛЬ.
        </div>

      </div>
    </div>
  </div>
</div>}

 {loginOpen&&<div className="overlay" onClick={()=>setLoginOpen(false)}><form className="modal" onSubmit={signIn} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setLoginOpen(false)}><X/></button><h2>ВХОД В АДМИНКУ</h2><p>Войди с учётной записью администратора Supabase.</p><input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Пароль" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="primary">Войти</button></form></div>}

{customerLoginOpen&&<div className="overlay" onClick={()=>setCustomerLoginOpen(false)}><form className="modal" onSubmit={customerSignIn} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setCustomerLoginOpen(false)}><X/></button><h2>ВХОД В АККАУНТ</h2><p>Войди, чтобы следить за своими заказами.</p><input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Пароль" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="primary">Войти</button><p>Ещё нет аккаунта? <button type="button" onClick={()=>{setCustomerLoginOpen(false);setRegisterOpen(true)}}>Зарегистрироваться</button></p></form></div>}
 {registerOpen&&<div className="overlay" onClick={()=>setRegisterOpen(false)}><form className="modal" onSubmit={signUp} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setRegisterOpen(false)}><X/></button><h2>РЕГИСТРАЦИЯ</h2><p>Создай аккаунт StreetProof, чтобы следить за заказами.</p><input type="email" placeholder="Твой Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Пароль (минимум 6 символов)" value={password} onChange={e=>setPassword(e.target.value)} minLength={6} required/><button className="primary">Зарегистрироваться</button><p>Уже есть аккаунт? <button type="button" onClick={()=>{setRegisterOpen(false);setCustomerLoginOpen(true)}}>Войти</button></p></form></div>}

{accountOpen && (
  <div className="overlay" onClick={() => setAccountOpen(false)}>
    <div className="modal account-modal" onClick={e => e.stopPropagation()}>

      <button
        type="button"
        className="close"
        onClick={() => setAccountOpen(false)}
      >
        <X />
      </button>

      <div className="account-heading">
        <div className="eyebrow">STREETPROOF ACCOUNT</div>
        <h2>ЛИЧНЫЙ КАБИНЕТ</h2>
        <p>{user?.email}</p>
      </div>

      <div className="account-tabs">
        <button
          type="button"
          className={accountTab === 'orders' ? 'account-tab active' : 'account-tab'}
          onClick={() => setAccountTab('orders')}
        >
          <Package size={17} /> Мои заказы
        </button>

        <button
          type="button"
          className={accountTab === 'profile' ? 'account-tab active' : 'account-tab'}
          onClick={() => setAccountTab('profile')}
        >
          <LogIn size={17} /> Профиль
        </button>
      </div>

      {accountTab === 'orders' && (
        <div className="account-tab-content">
          <h3>МОИ ЗАКАЗЫ</h3>

          {ordersLoading ? (
            <p className="empty">Загружаем заказы...</p>
          ) : customerOrders.length === 0 ? (
            <p className="empty">У тебя пока нет заказов.</p>
          ) : (
            customerOrders.map(order => (
              <div className="order-card" key={order.id}>
                <b>
                  Заказ №{order.id?.slice(0, 8).toUpperCase()}
                </b>

                <p>
                  Дата: {order.created_at
                    ? new Date(order.created_at).toLocaleDateString('ru-RU')
                    : '—'}
                </p>

                <div className="account-order-status">

  <div className="account-order-status-heading">
    <span>СТАТУС ЗАКАЗА</span>
    <strong className="account-status-label">
      {({
        new: 'Новый',
        confirmed: 'Подтверждён',
        awaiting_payment: 'Ожидает оплаты',
        paid: 'Оплачен',
        shipped: 'Отправлен',
        delivered: 'Доставлен',
        cancelled: 'Отменён'
      }[order.status] || order.status || 'Новый')}
    </strong>
  </div>

  {order.status === 'cancelled' ? (
    <p className="account-order-cancelled">
      Заказ отменён.
    </p>
  ) : (() => {
    const statusSteps = [
      { key: 'new', label: 'Принят' },
      { key: 'confirmed', label: 'Подтверждён' },
      { key: 'awaiting_payment', label: 'Ожидает оплаты' },
      { key: 'paid', label: 'Оплачен' },
      { key: 'shipped', label: 'Отправлен' },
      { key: 'delivered', label: 'Доставлен' }
    ];

    const currentIndex = Math.max(
      0,
      statusSteps.findIndex(step => step.key === (order.status || 'new'))
    );

    return (
      <div className="account-order-progress">
        {statusSteps.map((step, index) => (
          <div
            key={step.key}
            className={`account-progress-step
              ${index <= currentIndex ? 'is-complete' : ''}
              ${index < currentIndex ? 'is-passed' : ''}
              ${index === currentIndex ? 'is-current' : ''}`}
          >
            <span className="account-progress-dot">
              {index < currentIndex ? '✓' : index + 1}
            </span>

            <small>{step.label}</small>
          </div>
        ))}
      </div>
    );
  })()}

</div>

                <p>
                  Доставка: {({
                    cdek: 'СДЭК',
                    russian_post: 'Почта России',
                    yandex: 'Яндекс Доставка'
                  }[order.delivery_method] || 'Не указана')}
                </p>

                <div className="account-order-items">
                  {(order.items || []).map((item, i) => (
                    <p key={i}>
                      {item.name} · {item.size || 'Размер не указан'} · {item.qty} шт.
                    </p>
                  ))}
                </div>

                <b className="account-order-total">
                  {Number(order.total || 0).toLocaleString('ru-RU')} ₽
                </b>
              </div>
            ))
          )}
        </div>
      )}

     {accountTab === 'profile' && (
  <div className="account-tab-content account-profile-content">

    <h3>МОЙ ПРОФИЛЬ</h3>

    <div className="account-profile-card">

      <div className="account-profile-field">
        <span>ЭЛЕКТРОННАЯ ПОЧТА</span>
        <strong>{user?.email || 'Не указана'}</strong>
      </div>

      <div className="account-profile-field">
        <span>ТИП АККАУНТА</span>
        <strong>Покупатель StreetProof</strong>
      </div>

    </div>

    <div className="account-telegram-connect">

      <div className="account-telegram-heading">
        <Send size={23}/>

        <div>
          <strong>TELEGRAM УВЕДОМЛЕНИЯ</strong>
          <p>Получай новости о статусе своих заказов.</p>
        </div>
      </div>

      <button
        className="primary account-telegram-button"
        type="button"
        disabled={telegramLinkLoading}
        onClick={createTelegramLink}
      >
        <Send size={17}/>
        {telegramLinkLoading
          ? 'Создаём ссылку...'
          : 'Подключить Telegram'}
      </button>

      {telegramLinkUrl && (
        <a
          className="account-telegram-link"
          href={telegramLinkUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Открыть Telegram и подключить бота
          <ArrowRight size={16}/>
        </a>
      )}

      <small>
        После перехода нажми Start в Telegram для завершения подключения.
      </small>

    </div>

    <button
      className="primary account-logout"
      type="button"
      onClick={customerSignOut}
    >
      <LogOut size={17}/> Выйти из аккаунта
    </button>

  </div>
)}

    </div>
  </div>
)}

{form&&<div className="overlay" onClick={()=>setForm(null)}><form className="modal" onSubmit={saveProduct} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setForm(null)}><X/></button><h2>{form.id?'ИЗМЕНИТЬ ТОВАР':'НОВЫЙ ТОВАР'}</h2><input placeholder="Название модели" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/><select value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})}><option>Nike</option><option>adidas</option><option>Другие</option></select><select
  value={form.category||'Кроссовки'}
  onChange={e=>setForm({...form,category:e.target.value})}
>

  <option value="Кроссовки">Кроссовки</option>
  <option value="Футболки">Футболки</option>
  <option value="Худи">Худи</option>
  <option value="Аксессуары">Аксессуары</option>
</select>

<input
  type="number"
  placeholder="Цена, ₽"
  value={form.price}
  onChange={e=>setForm({...form,price:e.target.value})}
  required
/>

<input
  placeholder="Размеры (например 40–45)"
  value={form.size}
  onChange={e=>setForm({...form,size:e.target.value})}
/>

<div className="admin-image-uploader">

  <label>ФОТОГРАФИИ ТОВАРА</label>

  <p>
    Добавь до 5 фотографий. Первое фото будет отображаться в каталоге.
  </p>

  <div className="admin-image-grid">

    {(form.image_urls?.length
      ? form.image_urls
      : (form.image_url ? [form.image_url] : [])
    ).map((image,index)=>(
      <div className="admin-image-thumb" key={image+index}>

        <img src={image} alt={`Фото ${index+1}`}/>

        {index===0&&(
          <span className="admin-image-main">ГЛАВНОЕ</span>
        )}

        <button
          type="button"
          className="admin-image-remove"
          onClick={()=>{
            const images=form.image_urls?.length
              ? form.image_urls
              : (form.image_url?[form.image_url]:[]);

            const updated=images.filter((_,i)=>i!==index);

            setForm({
              ...form,
              image_urls:updated,
              image_url:updated[0]||''
            });
          }}
        >
          <X size={14}/>
        </button>

      </div>
    ))}

  </div>

  <label
    htmlFor="product-images"
    className="admin-image-select"
  >
    <Plus size={18}/>
    ВЫБРАТЬ ФОТОГРАФИИ
  </label>

  <input
    id="product-images"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    multiple
    disabled={
      (form.image_urls?.length || (form.image_url?1:0)) +
      (form.newImages?.length || 0) >= 5
    }
    onChange={e=>{
      const currentImages=form.image_urls?.length
        ? form.image_urls
        : (form.image_url?[form.image_url]:[]);

      const existingFiles=form.newImages||[];
      const available=Math.max(
        0,
        5-currentImages.length-existingFiles.length
      );

      const selected=Array.from(e.target.files||[]);

      if(selected.length>available){
        say(`Можно добавить ещё ${available} фото`);
      }

      setForm({
        ...form,
        newImages:[
          ...existingFiles,
          ...selected.slice(0,available)
        ]
      });

      e.target.value='';
    }}
  />

  {(form.newImages||[]).length>0&&(
    <div className="admin-image-files">
      {form.newImages.map((file,index)=>(
        <div key={index}>
          <Package size={14}/>
          {file.name}

          <button
            type="button"
            onClick={()=>{
              setForm({
                ...form,
                newImages:form.newImages.filter((_,i)=>i!==index)
              });
            }}
          >
            <X size={13}/>
          </button>
        </div>
      ))}
    </div>
  )}

  <small>
    JPG, PNG, WEBP · До 5 МБ на фотографию · Всего до 5 фото
  </small>

</div>

<textarea
  placeholder="Описание"
  value={form.description}
  onChange={e=>setForm({...form,description:e.target.value})}
/>

<button className="primary">
  Сохранить товар
</button>

</form>
</div>}
{checkout&&
  <div className="overlay" onClick={()=>setCheckout(false)}>
    <form
      className="modal"
      onSubmit={sendOrder}
      onClick={e=>e.stopPropagation()}
    >
      <button
        type="button"
        className="close"
        onClick={()=>setCheckout(false)}
      >
        <X/>
      </button>

      <h2>ОФОРМЛЕНИЕ ЗАКАЗА</h2>

      <p>Оставь контакты — мы свяжемся для подтверждения.</p>

      <input
        placeholder="Твоё имя"
        value={customer.name}
        onChange={e=>setCustomer({...customer,name:e.target.value})}
        required
      />

      <input
        placeholder="Телефон"
        value={customer.phone}
        onChange={e=>setCustomer({...customer,phone:e.target.value})}
        required
      />

      <input
        placeholder="Город"
        value={customer.city}
        onChange={e=>setCustomer({...customer,city:e.target.value})}
        required
      />

      <textarea
        placeholder="Комментарий к заказу"
        value={customer.comment}
        onChange={e=>setCustomer({...customer,comment:e.target.value})}
      />

      <div className="order-channel">
  <p>Выбери способ доставки</p>

  <select
    value={deliveryMethod}
    onChange={e=>setDeliveryMethod(e.target.value)}
  >
    <option value="cdek">СДЭК</option>
    <option value="russian_post">Почта России</option>
    <option value="yandex">Яндекс Доставка</option>
  </select>
</div>
     <div className="order-channel">
        <p>Куда отправить заказ?</p>

        <select
          value={orderChannel}
          onChange={e=>setOrderChannel(e.target.value)}
        >
          <option value="telegram">Telegram</option>
          <option value="vk">ВКонтакте</option>
        </select>
      </div>

      <button className="primary" type="submit">
        Отправить заказ · {total.toLocaleString('ru-RU')} ₽
      </button>
    </form>
  </div>
}
</>
}
createRoot(document.getElementById('root')).render(<App/>);
