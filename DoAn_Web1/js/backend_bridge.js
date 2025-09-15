(function () {
	function safeParse(s) { try { return JSON.parse(s); } catch(_) { return null; } }
	function getCurrentUserLS() { return safeParse(localStorage.getItem('CurrentUser')); }
	function setCurrentUserLS(u) { localStorage.setItem('CurrentUser', JSON.stringify(u)); }
	function setListUserLS(list) { localStorage.setItem('ListUser', JSON.stringify(list || [])); }
	function getListUserLS() { return safeParse(localStorage.getItem('ListUser')) || []; }
	function setListProductsLS(list) { localStorage.setItem('ListProducts', JSON.stringify(list || [])); }

	async function bootstrapProducts() {
		try {
			const items = await API.getProducts({ limit: 500 });
			setListProductsLS(items.map(p => ({
				name: p.name, company: p.company, img: p.img, price: p.price, star: p.star,
				rateCount: p.rateCount, promo: p.promo || { name: '', value: '0' }, detail: p.detail || {}, masp: p.masp
			})));
		} catch (e) { /* ignore */ }
	}

	async function syncUserToLocal(userBasic) {
		try {
			const cart = await API.getCart(userBasic.id);
			const orders = await API.myOrders();
			const current = {
				ho: userBasic.ho, ten: userBasic.ten, email: userBasic.email,
				username: userBasic.username, pass: '', off: false,
				products: (cart || []).map(i => ({ ma: i.ma, soluong: i.soluong, date: i.date || new Date() })),
				donhang: (orders || []).map(o => ({ sp: o.items.map(it => ({ ma: it.ma, soluong: it.soluong, date: it.date })), ngaymua: o.ngaymua, tinhTrang: o.tinhTrang }))
			};
			setCurrentUserLS(current);
			const list = getListUserLS();
			const idx = list.findIndex(u => u.username === current.username);
			if (idx >= 0) list[idx] = current; else list.push(current);
			setListUserLS(list);
		} catch (e) { /* ignore */ }
	}

	async function overrideAuth() {
		const origLogin = window.logIn;
		window.logIn = function(form) {
			(async () => {
				try {
					const uname = form.username.value;
					const pwd = form.pass.value;
					if (window.DEBUG_API) console.log('[UI login payload]', { username: uname, password: '***' });
					let r;
					if (uname.toLowerCase() === 'admin') {
						// Admin flow → use admin login endpoint and set admin flag for legacy UI
						r = await API.adminLogin(uname, pwd);
						try { localStorage.setItem('admin', 'true'); localStorage.removeItem('CurrentUser'); } catch(_) {}
						alert('Đăng nhập admin thành công');
						// Redirect to admin page to avoid stale state
						window.location.href = 'admin.html';
					} else {
						// Normal user
						r = await API.login(uname, pwd);
						await syncUserToLocal(r.user);
						try { if (window.capNhat_ThongTin_CurrentUser) window.capNhat_ThongTin_CurrentUser(); } catch(_) {}
						try { if (window.showTaiKhoan) window.showTaiKhoan(false); } catch(_) {}
						alert('Đăng nhập thành công');
					}
				} catch (e) {
					console.error('Login error:', e);
					alert('Lỗi đăng nhập: ' + e.message);
				}
			})();
			return false; // prevent form submission synchronously
		};

		const origSign = window.signUp;
		window.signUp = function(form) {
			(async () => {
				try {
					const payload = { ho: form.ho.value, ten: form.ten.value, email: form.email.value, username: form.newUser.value, password: form.newPass.value };
					if (window.DEBUG_API) console.log('[UI signup payload]', payload);
					const r = await API.register(payload);
					await syncUserToLocal(r.user);
					try { if (window.capNhat_ThongTin_CurrentUser) window.capNhat_ThongTin_CurrentUser(); } catch(_) {}
					try { if (window.showTaiKhoan) window.showTaiKhoan(false); } catch(_) {}
					alert('Đăng kí thành công, Bạn sẽ được tự động đăng nhập!');
				} catch (e) {
					alert('Đăng ký thất bại: ' + e.message);
				}
			})();
			return false; // prevent form submission synchronously
		};
	}

	function ensureScripts() {
		if (!window.API) {
			console.error('API client not loaded');
		}
	}

	async function overrideCartAndCheckout() {
		const user = getCurrentUserLS();
		if (!user) return;
		let userId = null;
		if (API.getToken()) {
			userId = (await API.me().catch(() => null))?.user?.id;
		}
		if (!userId) return;

		const origAdd = window.themVaoGioHang;
		window.themVaoGioHang = async function(masp, tensp) {
			try { await API.addToCart(userId, masp, 1); } catch(_) {}
			return origAdd ? origAdd(masp, tensp) : undefined;
		};

		if (window.thanhToan) {
			const origPay = window.thanhToan;
			window.thanhToan = async function() {
				const cu = getCurrentUserLS();
				const items = (cu?.products || []).map(p => ({ ma: p.ma, soluong: p.soluong, date: p.date || new Date() }));
				if (items.length) { try { await API.createOrder(items); } catch(_) {} }
				return origPay();
			};
		}
	}

	async function initBridge() {
		try { if (window.DEBUG_API == null) { window.DEBUG_API = (localStorage.getItem('DEBUG_API') === '1'); } } catch(_) {}
		if (window.DEBUG_API) console.log('[bridge] init');
		ensureScripts();
		await bootstrapProducts();
		try {
			if (API.getToken()) {
				const prof = await API.me();
				if (prof && prof.user) { await syncUserToLocal(prof.user); }
			}
		} catch(_) {}
		overrideAuth();
		overrideCartAndCheckout();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initBridge);
	} else {
		// DOM already loaded; run immediately
		initBridge();
	}
})();




