/* B-387 – Dữ liệu GIẢ cho bản chạy thử tra cứu nhiều chiều.
   Sinh ngay trong trình duyệt bằng bộ số ngẫu nhiên có hạt giống cố định, nên mỗi lần mở
   ra đúng một bộ số (kiểm thử lặp lại được). KHÔNG có dữ liệu vụ án thật (AGENTS.md §4.6).
   Danh mục tội danh, khoản, mức độ: chép từ bản mẫu B-284 – [Unverified], chờ Q-237.
   Danh mục phương thức, thủ đoạn: 12 nhóm giả định của B-168 – [Unverified], chờ Q-109, Q-137.
   Danh mục phường, xã: giả định – chờ Q-240. */
(function () {
  'use strict';

  function taoRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var R = taoRng(422387);
  function nguyen(a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function chon(ds) { return ds[Math.floor(R() * ds.length)]; }
  /* chọn theo trọng số: ds = [[giá trị, trọng số], …] */
  function chonTS(ds) {
    var tong = 0, i;
    for (i = 0; i < ds.length; i++) tong += ds[i][1];
    var x = R() * tong;
    for (i = 0; i < ds.length; i++) { x -= ds[i][1]; if (x < 0) return ds[i][0]; }
    return ds[ds.length - 1][0];
  }

  /* ---------- ngày: lưu bằng số ngày kể từ 01/01/2020 ---------- */
  var MOC = Date.UTC(2020, 0, 1);
  function soNgay(d, m, y) { return Math.round((Date.UTC(y, m - 1, d) - MOC) / 86400000); }
  function tuSoNgay(n) { return new Date(MOC + n * 86400000); }
  function chuNgay(n) {
    if (n == null || n < 0) return '';
    var d = tuSoNgay(n);
    return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear();
  }
  var HOM_NAY = soNgay(30, 11, 2026);

  /* ---------- danh mục ---------- */
  var DIA_BAN = [
    ['Hà Nội', ['Phường Đống Đa', 'Phường Hoàn Kiếm', 'Phường Ba Đình', 'Phường Cầu Giấy', 'Phường Thanh Xuân', 'Xã Thanh Trì']],
    ['Quảng Ninh', ['Phường Hạ Long', 'Phường Cẩm Phả', 'Phường Uông Bí', 'Phường Móng Cái']],
    ['Thanh Hóa', ['Phường Hạc Thành', 'Phường Sầm Sơn', 'Phường Bỉm Sơn', 'Xã Thọ Xuân']],
    ['Hải Phòng', ['Phường Hồng Bàng', 'Phường Lê Chân', 'Phường Ngô Quyền', 'Phường Đồ Sơn']],
    ['Nghệ An', ['Phường Trường Vinh', 'Phường Cửa Lò', 'Xã Nam Đàn', 'Xã Diễn Châu']],
    ['Bắc Ninh', ['Phường Kinh Bắc', 'Phường Từ Sơn', 'Phường Bắc Giang', 'Xã Yên Phong']],
    ['Hưng Yên', ['Phường Phố Hiến', 'Phường Thái Bình', 'Xã Văn Giang', 'Xã Tiền Hải']],
    ['Phú Thọ', ['Phường Việt Trì', 'Phường Hòa Bình', 'Phường Vĩnh Yên', 'Xã Lâm Thao']],
    ['Lào Cai', ['Phường Lào Cai', 'Phường Sa Pa', 'Phường Yên Bái', 'Xã Bảo Thắng']],
    ['Đà Nẵng', ['Phường Hải Châu', 'Phường Sơn Trà', 'Phường Hội An', 'Xã Hòa Vang']],
    ['TP Hồ Chí Minh', ['Phường Sài Gòn', 'Phường Bến Thành', 'Phường Thủ Đức', 'Phường Vũng Tàu']],
    ['Cần Thơ', ['Phường Ninh Kiều', 'Phường Cái Răng', 'Phường Sóc Trăng', 'Xã Phong Điền']]
  ];
  /* cây địa bàn: nút = {ten, cha}; tỉnh đứng trước, xã đứng sau */
  var cayDB = [], xaCuaTinh = [];
  DIA_BAN.forEach(function (t) { cayDB.push({ ten: t[0], cha: -1 }); });
  DIA_BAN.forEach(function (t, i) {
    xaCuaTinh[i] = [];
    t[1].forEach(function (x) { xaCuaTinh[i].push(cayDB.length); cayDB.push({ ten: x, cha: i }); });
  });

  /* cây đơn vị – chỉ hệ Cảnh sát (phạm vi của vai trò đăng nhập trong bản thử) */
  var DV = [
    /* ma, tên ngắn, tên đầy đủ, cha, tỉnh (chỉ số DIA_BAN, -1 = toàn quốc), nhóm tội, trọng số */
    ['C01', 'C01 – Bộ Công an', 'Cục CSĐT tội phạm về TTXH', -1, -1, 'ttxh', 3],
    ['C03', 'C03 – Bộ Công an', 'Cục CSĐT tội phạm về tham nhũng, kinh tế, buôn lậu', -1, -1, 'kt', 3],
    ['C04', 'C04 – Bộ Công an', 'Cục CSĐT tội phạm về ma túy', -1, -1, 'mt', 2],
    ['PC01-HN', 'PC01 – Hà Nội', 'Phòng CSĐT tội phạm về TTXH – CA TP Hà Nội', 0, 0, 'ttxh', 16],
    ['PC01-QN', 'PC01 – Quảng Ninh', 'Phòng CSĐT tội phạm về TTXH – CA tỉnh Quảng Ninh', 0, 1, 'ttxh', 9],
    ['PC01-TH', 'PC01 – Thanh Hóa', 'Phòng CSĐT tội phạm về TTXH – CA tỉnh Thanh Hóa', 0, 2, 'ttxh', 10],
    ['PC03-HN', 'PC03 – Hà Nội', 'Phòng CSĐT tội phạm về tham nhũng, kinh tế – CA TP Hà Nội', 1, 0, 'kt', 7],
    ['PC03-QN', 'PC03 – Quảng Ninh', 'Phòng CSĐT tội phạm về tham nhũng, kinh tế – CA tỉnh Quảng Ninh', 1, 1, 'kt', 4],
    ['PC03-TH', 'PC03 – Thanh Hóa', 'Phòng CSĐT tội phạm về tham nhũng, kinh tế – CA tỉnh Thanh Hóa', 1, 2, 'kt', 4],
    ['PC04-HN', 'PC04 – Hà Nội', 'Phòng CSĐT tội phạm về ma túy – CA TP Hà Nội', 2, 0, 'mt', 7],
    ['PC04-QN', 'PC04 – Quảng Ninh', 'Phòng CSĐT tội phạm về ma túy – CA tỉnh Quảng Ninh', 2, 1, 'mt', 5],
    ['PC04-TH', 'PC04 – Thanh Hóa', 'Phòng CSĐT tội phạm về ma túy – CA tỉnh Thanh Hóa', 2, 2, 'mt', 5],
    ['CAX-DD', 'CA phường Đống Đa', 'Công an phường Đống Đa', 3, 0, 'xa', 3],
    ['CAX-HK', 'CA phường Hoàn Kiếm', 'Công an phường Hoàn Kiếm', 3, 0, 'xa', 3],
    ['CAX-CG', 'CA phường Cầu Giấy', 'Công an phường Cầu Giấy', 3, 0, 'xa', 3],
    ['CAX-TT', 'CA xã Thanh Trì', 'Công an xã Thanh Trì', 3, 0, 'xa', 2]
  ];
  var cayDV = DV.map(function (d) { return { ten: d[1], cha: d[3], day: d[2], ma: d[0] }; });
  var XA_CUA_CAX = { 'CAX-DD': 0, 'CAX-HK': 1, 'CAX-CG': 3, 'CAX-TT': 5 }; /* vị trí trong xã của Hà Nội */

  /* Tội danh: [Điều, tên, {khoản: mức độ}] – chép từ B-284 ([Unverified], Q-237) */
  var MD = ['Ít nghiêm trọng', 'Nghiêm trọng', 'Rất nghiêm trọng', 'Đặc biệt nghiêm trọng'];
  var TOI = [
    ['123', 'Giết người', [3, 2, 1]],
    ['134', 'Cố ý gây thương tích', [0, 1, 2, 2, 3, 3, 0]],
    ['168', 'Cướp tài sản', [2, 2, 3, 3, 0]],
    ['171', 'Cướp giật tài sản', [1, 2, 2, 3, 0]],
    ['173', 'Trộm cắp tài sản', [0, 1, 2, 3, 0]],
    ['174', 'Lừa đảo chiếm đoạt tài sản', [0, 1, 2, 3, 0]],
    ['175', 'Lạm dụng tín nhiệm chiếm đoạt tài sản', [0, 1, 2, 3]],
    ['249', 'Tàng trữ trái phép chất ma túy', [1, 2, 2, 3, 0]],
    ['250', 'Vận chuyển trái phép chất ma túy', [1, 2, 3, 3, 0]],
    ['251', 'Mua bán trái phép chất ma túy', [1, 2, 3, 3, 0]],
    ['290', 'Sử dụng mạng máy tính chiếm đoạt tài sản', [0, 1, 2, 3, 0]],
    ['318', 'Gây rối trật tự công cộng', [0, 1]],
    ['353', 'Tham ô tài sản', [1, 2, 3, 3, 0]],
    ['356', 'Lợi dụng chức vụ, quyền hạn trong khi thi hành công vụ', [0, 1, 2]]
  ];
  var TOI_TEN = TOI.map(function (t) { return 'Điều ' + t[0] + ' – ' + t[1]; });
  function viTriToi(dieu) { for (var i = 0; i < TOI.length; i++) if (TOI[i][0] === dieu) return i; return 0; }
  var TOI_THEO_NHOM = {
    ttxh: [['123', 4], ['134', 14], ['168', 6], ['171', 7], ['173', 20], ['174', 22], ['175', 9], ['318', 8], ['290', 10]],
    kt: [['174', 25], ['175', 18], ['353', 22], ['356', 15], ['290', 20]],
    mt: [['249', 40], ['250', 15], ['251', 45]],
    xa: [['134', 30], ['173', 45], ['318', 25]]
  };

  /* Phương thức, thủ đoạn – 12 nhóm giả định của B-168 + "Chưa xác định" */
  var TD = ['Dùng vũ lực, đe dọa dùng vũ lực', 'Lợi dụng đêm tối, nhà không có người',
    'Phá khóa, cắt khóa, đột nhập', 'Trộm trên phương tiện giao thông',
    'Giả danh cơ quan, tổ chức qua điện thoại', 'Lừa đảo trên không gian mạng',
    'Lập hồ sơ, chứng từ khống', 'Lợi dụng chức vụ, quyền hạn',
    'Vận chuyển, giấu trong hàng hóa', 'Hoạt động theo nhóm, có phân công',
    'Sử dụng tài khoản, ví điện tử trung gian', 'Thủ đoạn khác', 'Chưa xác định'];
  var TD_THEO_TOI = {
    '123': [[0, 60], [9, 15], [11, 25]],
    '134': [[0, 65], [9, 20], [11, 15]],
    '168': [[0, 70], [9, 30]],
    '171': [[0, 45], [3, 30], [9, 25]],
    '173': [[1, 35], [2, 35], [3, 22], [11, 8]],
    '174': [[5, 40], [4, 22], [10, 16], [6, 14], [11, 8]],
    '175': [[6, 45], [10, 15], [11, 40]],
    '249': [[8, 35], [9, 35], [11, 30]],
    '250': [[8, 65], [9, 35]],
    '251': [[9, 50], [8, 25], [10, 15], [11, 10]],
    '290': [[5, 55], [10, 30], [4, 15]],
    '318': [[0, 45], [9, 40], [11, 15]],
    '353': [[7, 50], [6, 50]],
    '356': [[7, 80], [6, 20]]
  };

  var TRANG_THAI = ['Đang giải quyết', 'Không khởi tố vụ án', 'Đang điều tra', 'Tạm đình chỉ điều tra',
    'Đình chỉ điều tra', 'Đã có kết luận điều tra', 'Đã chuyển Viện kiểm sát'];
  var BPNC = ['Không áp dụng', 'Tạm giữ', 'Tạm giam', 'Cấm đi khỏi nơi cư trú', 'Tạm hoãn xuất cảnh', 'Bảo lĩnh'];
  var TRUY_NA = ['Không', 'Truy nã', 'Chờ đình nã', 'Đình nã'];
  var GIOI = ['Nam', 'Nữ'];
  var DAN_TOC = ['Kinh', 'Tày', 'Thái', 'Mường', 'Nùng', 'H’Mông', 'Dao', 'Không áp dụng (người nước ngoài)'];
  var QUOC_TICH = ['Việt Nam', 'Trung Quốc', 'Lào', 'Hàn Quốc'];

  var HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô', 'Dương', 'Lý', 'Phan', 'Đinh', 'Trịnh'];
  var DEM_NAM = ['Văn', 'Hữu', 'Đức', 'Quang', 'Minh', 'Công', 'Bá', 'Thanh', 'Xuân', 'Ngọc'];
  var TEN_NAM = ['Hùng', 'Dũng', 'Long', 'Nam', 'Khánh', 'Tuấn', 'Thắng', 'Hải', 'Sơn', 'Quân', 'Tú', 'Kiên', 'Phong', 'An', 'Bình'];
  var DEM_NU = ['Thị', 'Thu', 'Ngọc', 'Thanh', 'Phương', 'Minh'];
  var TEN_NU = ['Lan', 'Hương', 'Nga', 'Mai', 'Huyền', 'Trang', 'Nhung', 'Hà', 'Linh', 'Yến'];
  function hoTen(nu) {
    return nu ? chon(HO) + ' ' + chon(DEM_NU) + ' ' + chon(TEN_NU)
              : chon(HO) + ' ' + chon(DEM_NAM) + ' ' + chon(TEN_NAM);
  }
  function chuSo(n) { var s = ''; for (var i = 0; i < n; i++) s += Math.floor(R() * 10); return s; }

  /* ---------- cán bộ thụ lý: 4–7 người mỗi đơn vị ---------- */
  var CB = [], cbCuaDV = [];
  DV.forEach(function (d, i) {
    cbCuaDV[i] = [];
    var n = d[5] === 'xa' ? 3 : nguyen(4, 7);
    for (var k = 0; k < n; k++) { cbCuaDV[i].push(CB.length); CB.push(hoTen(R() < 0.15) + ' – ' + d[1]); }
  });

  /* ---------- người ---------- */
  var NG = { ma: [], ten: [], cccd: [], gioi: [], danToc: [], quocTich: [], sinh: [], tt: [] };
  /* tuổi được rút theo thời điểm xảy ra vụ (ngayVu), không theo hôm nay */
  function taoNguoi(nhomToi, tinhVu, ngayVu) {
    var i = NG.ma.length;
    var nu = R() < (nhomToi === 'kt' ? 0.3 : 0.11);
    var nhomTuoi;
    if (nhomToi === 'kt') nhomTuoi = chonTS([[3, 18], [4, 46], [5, 30], [6, 6]]);
    else if (nhomToi === 'xa') nhomTuoi = chonTS([[0, 1], [1, 6], [2, 14], [3, 44], [4, 24], [5, 9], [6, 2]]);
    else nhomTuoi = chonTS([[0, 0.4], [1, 2.2], [2, 6], [3, 43], [4, 33], [5, 12.5], [6, 2.9]]);
    var kh = [[10, 13], [14, 15], [16, 17], [18, 30], [31, 45], [46, 60], [61, 78]][nhomTuoi];
    var tuoi = nguyen(kh[0], kh[1]);
    var sinh = ngayVu - tuoi * 365 - Math.floor(tuoi / 4) - nguyen(1, 360);
    var qt = chonTS([[0, 975], [1, 12], [2, 8], [3, 5]]);
    var tinhTT = R() < 0.74 ? tinhVu : nguyen(0, DIA_BAN.length - 1);
    NG.ma.push('DT-' + chuSo(9));
    NG.ten.push(qt === 0 ? hoTen(nu) : chon(['Li Wei', 'Zhang Min', 'Somchai K.', 'Kim Dong-hyun', 'Park Ji-ho', 'Bounmy S.']));
    NG.cccd.push(qt === 0 && R() > 0.012 ? '0' + chuSo(11) : '');
    NG.gioi.push(nu ? 1 : 0);
    NG.danToc.push(qt === 0 ? chonTS([[0, 84], [1, 4], [2, 4], [3, 3], [4, 2], [5, 2], [6, 1]]) : 7);
    NG.quocTich.push(qt);
    NG.sinh.push(sinh);
    NG.tt.push(chon(xaCuaTinh[tinhTT]));
    return i;
  }
  function tuoiTai(sinh, ngay) {
    var a = tuSoNgay(sinh), b = tuSoNgay(ngay);
    var t = b.getUTCFullYear() - a.getUTCFullYear();
    if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) t--;
    return t;
  }

  /* ---------- vụ và lượt đối tượng trong vụ ---------- */
  var SO_VU = 4500;
  var VU = { ma: [], ten: [], dv: [], cb: [], dd: [], toi: [], td: [], xayRa: [], tiepNhan: [], khoiTo: [], tt: [], kin: [], soDT: [] };
  var L = { ng: [], vu: [], khoan: [], md: [], bpnc: [], truyNa: [], tuoiHV: [] };
  var dvTS = DV.map(function (d, i) { return [i, d[6]]; });
  var dem = {};
  var D0 = soNgay(1, 10, 2024), D1 = soNgay(31, 12, 2025), D2 = soNgay(1, 1, 2026), D3 = soNgay(15, 11, 2026);

  for (var v = 0; v < SO_VU; v++) {
    var dvI = chonTS(dvTS), d = DV[dvI], nhom = d[5];
    var tinh = d[4] >= 0 ? (R() < 0.92 ? d[4] : nguyen(0, DIA_BAN.length - 1)) : nguyen(0, DIA_BAN.length - 1);
    var xa = nhom === 'xa' ? xaCuaTinh[0][XA_CUA_CAX[d[0]]] : chon(xaCuaTinh[tinh]);
    if (nhom === 'xa') tinh = 0;
    var dieu = chonTS(TOI_THEO_NHOM[nhom]), toiI = viTriToi(dieu);
    var tdI = R() < 0.1 ? 12 : chonTS(TD_THEO_TOI[dieu]);
    var xayRa = R() < 0.62 ? nguyen(D2, D3) : nguyen(D0, D1);
    var tiepNhan = Math.min(HOM_NAY, xayRa + nguyen(0, 18));
    var khoiTo = tiepNhan + nguyen(3, 55), tt;
    if (khoiTo > HOM_NAY - 2) { khoiTo = -1; tt = 0; }
    else if (R() < 0.13) { khoiTo = -1; tt = 1; }
    else {
      var tuoiVu = HOM_NAY - khoiTo;
      tt = tuoiVu < 60 ? chonTS([[2, 90], [3, 6], [5, 4]])
         : tuoiVu < 180 ? chonTS([[2, 48], [3, 10], [4, 4], [5, 16], [6, 22]])
         : chonTS([[2, 14], [3, 11], [4, 6], [5, 14], [6, 55]]);
    }
    var nam = tuSoNgay(tiepNhan).getUTCFullYear();
    var khoa = d[0].replace('-', '') + nam;
    dem[khoa] = (dem[khoa] || 0) + 1;
    var soDT = (dieu === '251' || dieu === '250' || tdI === 9)
      ? chonTS([[1, 18], [2, 28], [3, 24], [4, 16], [5, 9], [6, 5]])
      : chonTS([[1, 56], [2, 24], [3, 11], [4, 6], [5, 3]]);
    VU.ma.push('HS-' + d[0].replace('-', '') + '-' + nam + '-' + ('000' + dem[khoa]).slice(-4));
    VU.ten.push(TOI[toiI][1] + ' tại ' + cayDB[xa].ten + ', ' + DIA_BAN[tinh][0]);
    VU.dv.push(dvI); VU.cb.push(chon(cbCuaDV[dvI])); VU.dd.push(xa); VU.toi.push(toiI); VU.td.push(tdI);
    VU.xayRa.push(xayRa); VU.tiepNhan.push(tiepNhan); VU.khoiTo.push(khoiTo); VU.tt.push(tt);
    VU.kin.push(R() < 0.025 ? 1 : 0); VU.soDT.push(soDT);

    var trongVu = {};
    for (var k = 0; k < soDT; k++) {
      var ng;
      /* khoảng 8% lượt là người đã có trong một vụ trước đó (một người, nhiều vụ) */
      if (NG.ma.length > 200 && R() < 0.08) {
        ng = nguyen(0, NG.ma.length - 1);
        if (trongVu[ng] || tuoiTai(NG.sinh[ng], xayRa) < 14) ng = taoNguoi(nhom, tinh, xayRa);
      } else ng = taoNguoi(nhom, tinh, xayRa);
      trongVu[ng] = 1;
      var dsKhoan = TOI[toiI][2];
      var kh = Math.min(dsKhoan.length - 1, chonTS([[0, 52], [1, 28], [2, 13], [3, 7]]));
      if (nhom === 'xa') kh = dsKhoan[0] <= 1 ? 0 : kh; /* Công an xã: tội ít nghiêm trọng, nghiêm trọng (Đ37 K1a BLTTHS) */
      var md = dsKhoan[kh];
      if (nhom === 'xa' && md > 1) { kh = 0; md = dsKhoan[0]; }
      var tuoiHV = tuoiTai(NG.sinh[ng], xayRa);
      var bp;
      if (tuoiHV < 14) bp = 0;
      else if (khoiTo < 0) bp = chonTS([[0, 90], [1, 10]]);
      else if (tuoiHV < 18) bp = chonTS([[0, 30], [3, 45], [5, 15], [2, 10]]);
      else bp = md >= 2 ? chonTS([[2, 62], [3, 18], [5, 6], [4, 6], [0, 8]])
                        : chonTS([[2, 22], [3, 40], [5, 10], [4, 4], [0, 24]]);
      var tn = (khoiTo < 0 || tuoiHV < 14) ? 0 : chonTS([[0, 950], [1, 34], [2, 5], [3, 11]]);
      if (tn === 1) bp = 0;
      L.ng.push(ng); L.vu.push(v); L.khoan.push(kh + 1); L.md.push(md); L.bpnc.push(bp); L.truyNa.push(tn); L.tuoiHV.push(tuoiHV);
    }
  }

  /* ================= CÁC BẢNG CON CỦA HỒ SƠ (v3.0) =================
     Mỗi bảng con trỏ về một vụ (và có thể về một lượt đối tượng). Sinh SAU vòng lặp chính nên
     dữ liệu vụ, người, lượt ở trên không đổi so với bản trước. Danh mục chép từ bản mẫu B-284. */
  var LOAI_VB = ['Quyết định khởi tố vụ án', 'Quyết định khởi tố bị can', 'Quyết định phân công Điều tra viên',
    'Lệnh bắt bị can để tạm giam', 'Lệnh khám xét', 'Quyết định tạm đình chỉ điều tra', 'Bản kết luận điều tra',
    'Quyết định gia hạn điều tra', 'Biên bản ghi lời khai', 'Quyết định trưng cầu giám định'];
  var KY_HIEU = ['QĐ', 'QĐ', 'QĐ', 'L', 'L', 'QĐ', 'KLĐT', 'QĐ', 'BB', 'QĐ'];
  var HIEU_LUC = ['Đang có hiệu lực', 'Không có hiệu lực (Viện kiểm sát hủy)', 'Không có hiệu lực (Thủ trưởng hủy)'];
  var PHAN_LOAI_KN = ['Khiếu nại', 'Tố cáo'];
  var HINH_THUC_KN = ['Trực tiếp', 'Qua đường bưu chính', 'Qua hòm thư điện tử', 'Qua đường dây nóng'];
  var TRANG_THAI_KN = ['Mới tiếp nhận', 'Đang xem xét', 'Đang giải quyết', 'Đã giải quyết', 'Chuyển đơn'];
  var LOAI_TN = ['Truy nã thường', 'Truy nã nguy hiểm', 'Truy nã đặc biệt nguy hiểm'];
  var TRANG_THAI_TN = ['Chưa bắt', 'Đã bắt', 'Đã đình nã', 'Đã ra đầu thú'];
  var DOI_TUONG_TT = ['Người bỏ trốn', 'Người mất tích', 'Tang vật, phương tiện', 'Tử thi chưa rõ tung tích'];
  var TRANG_THAI_TT = ['Đang truy tìm', 'Đã tìm thấy', 'Đã chấm dứt truy tìm'];
  var NGAN_HANG = ['Vietcombank', 'VietinBank', 'BIDV', 'Agribank', 'Techcombank', 'MB Bank', 'ACB', 'Sacombank', 'TPBank', 'VPBank'];

  var cbDV = []; cbCuaDV.forEach(function (ds, i) { ds.forEach(function (c) { cbDV[c] = i; }); });
  var luotDau = [], luotSo = []; /* các lượt của một vụ nằm liền nhau */
  L.vu.forEach(function (v2, i) { if (luotDau[v2] == null) { luotDau[v2] = i; luotSo[v2] = 0; } luotSo[v2]++; });
  var VB = { so: [], loai: [], ngay: [], ky: [], hl: [], vu: [], luot: [] };
  var KN = { ma: [], phanLoai: [], hinhThuc: [], ngay: [], tt: [], vu: [] };
  var TN = { so: [], loai: [], ngay: [], tt: [], luot: [], vu: [] };
  var TT = { so: [], doiTuong: [], ngay: [], tt: [], vu: [] };
  var TK = { so: [], nganHang: [], chu: [], vu: [] };
  var demSo = {};
  function soTiep(khoa) { demSo[khoa] = (demSo[khoa] || 0) + 1; return demSo[khoa]; }
  function maDV(v2) { return DV[VU.dv[v2]][0].replace('-', ''); }
  function themVB(v2, loai, ngay, luot) {
    ngay = Math.min(ngay, HOM_NAY);
    var nam = tuSoNgay(ngay).getUTCFullYear(), dvI = VU.dv[v2];
    VB.so.push(soTiep('VB' + dvI + nam + KY_HIEU[loai]) + '/' + KY_HIEU[loai] + '-' + maDV(v2) + '/' + nam);
    VB.loai.push(loai); VB.ngay.push(ngay);
    VB.ky.push(cbCuaDV[dvI][R() < 0.7 ? 0 : 1]); /* người ký: hai cán bộ đầu danh sách của đơn vị coi như lãnh đạo */
    VB.hl.push(chonTS([[0, 95], [1, 3], [2, 2]])); VB.vu.push(v2); VB.luot.push(luot == null ? -1 : luot);
  }
  for (var v3 = 0; v3 < SO_VU; v3++) {
    var tn3 = VU.tiepNhan[v3], kt3 = VU.khoiTo[v3], tt3 = VU.tt[v3], nam3 = tuSoNgay(tn3).getUTCFullYear(), x3;
    themVB(v3, 2, tn3 + nguyen(0, 2));
    if (R() < 0.6) themVB(v3, 8, tn3 + nguyen(1, 10));
    if (kt3 >= 0) {
      themVB(v3, 0, kt3);
      for (x3 = luotDau[v3]; x3 < luotDau[v3] + luotSo[v3]; x3++) {
        themVB(v3, 1, kt3 + nguyen(0, 25), x3);
        if (L.bpnc[x3] === 2) themVB(v3, 3, kt3 + nguyen(0, 10), x3);
        if (L.truyNa[x3] > 0) {
          TN.so.push(soTiep('TN' + VU.dv[v3]) + '/QĐTN-' + maDV(v3));
          TN.loai.push(L.md[x3] >= 2 ? chonTS([[0, 30], [1, 45], [2, 25]]) : chonTS([[0, 80], [1, 20]]));
          TN.ngay.push(Math.min(HOM_NAY, kt3 + nguyen(10, 90)));
          TN.tt.push(L.truyNa[x3] === 1 ? 0 : (L.truyNa[x3] === 3 ? 2 : chon([1, 3])));
          TN.luot.push(x3); TN.vu.push(v3);
        }
      }
      if (R() < 0.3) themVB(v3, 4, kt3 + nguyen(0, 15));
      if (R() < 0.35) themVB(v3, 9, kt3 + nguyen(2, 30));
      if (R() < 0.15) themVB(v3, 7, kt3 + nguyen(50, 110));
      if (tt3 === 3) themVB(v3, 5, kt3 + nguyen(40, 120));
      if (tt3 === 5 || tt3 === 6) themVB(v3, 6, kt3 + nguyen(40, 150));
    }
    if (R() < 0.08) for (x3 = 0, tn3 = nguyen(1, 2); x3 < tn3; x3++) {
      var ngKN = Math.min(HOM_NAY, VU.tiepNhan[v3] + nguyen(5, 120));
      KN.ma.push('KN-' + maDV(v3) + '-' + nam3 + '-' + ('00' + soTiep('KN' + VU.dv[v3] + nam3)).slice(-3));
      KN.phanLoai.push(chonTS([[0, 70], [1, 30]])); KN.hinhThuc.push(nguyen(0, 3)); KN.ngay.push(ngKN);
      KN.tt.push(HOM_NAY - ngKN < 20 ? chonTS([[0, 50], [1, 50]]) : chonTS([[1, 10], [2, 25], [3, 55], [4, 10]]));
      KN.vu.push(v3);
    }
    if (R() < 0.04) {
      TT.so.push(soTiep('TT' + VU.dv[v3]) + '/TT-' + maDV(v3));
      TT.doiTuong.push(chonTS([[0, 30], [1, 25], [2, 40], [3, 5]]));
      TT.ngay.push(Math.min(HOM_NAY, VU.tiepNhan[v3] + nguyen(1, 40)));
      TT.tt.push(chonTS([[0, 55], [1, 35], [2, 10]])); TT.vu.push(v3);
    }
    if ((VU.toi[v3] === 5 || VU.toi[v3] === 6 || VU.toi[v3] === 10) && R() < 0.45) for (x3 = 0, tn3 = nguyen(1, 3); x3 < tn3; x3++) {
      TK.so.push(chuSo(nguyen(10, 13))); TK.nganHang.push(nguyen(0, NGAN_HANG.length - 1));
      TK.chu.push(hoTen(R() < 0.3).toUpperCase()); TK.vu.push(v3);
    }
  }

  var tuoiNay = NG.sinh.map(function (s) { return tuoiTai(s, HOM_NAY); });

  window.TCDC_DATA = {
    homNay: HOM_NAY, chuNgay: chuNgay, soNgay: soNgay, tuSoNgay: tuSoNgay,
    nguoi: NG, vu: VU, luot: L, tuoiNay: tuoiNay, soLuot: L.ng.length,
    dm: {
      cayDB: cayDB, soTinh: DIA_BAN.length, cayDV: cayDV, toi: TOI_TEN, toiNgan: TOI.map(function (t) { return 'Điều ' + t[0]; }),
      mucDo: MD, thuDoan: TD, trangThai: TRANG_THAI, bpnc: BPNC, truyNa: TRUY_NA, gioi: GIOI,
      danToc: DAN_TOC, quocTich: QUOC_TICH, canBo: CB, canBoDV: cbDV,
      loaiVB: LOAI_VB, hieuLuc: HIEU_LUC, phanLoaiKN: PHAN_LOAI_KN, hinhThucKN: HINH_THUC_KN, trangThaiKN: TRANG_THAI_KN,
      loaiTN: LOAI_TN, trangThaiTN: TRANG_THAI_TN, doiTuongTT: DOI_TUONG_TT, trangThaiTT: TRANG_THAI_TT, nganHang: NGAN_HANG
    },
    con: { VB: VB, KN: KN, TN: TN, TT: TT, TK: TK }
  };
})();


/* B-393 · Tra cứu nhiều chiều bằng câu v3.1 – lớp bổ sung (nạp SAU dữ liệu giả, TRƯỚC bộ máy v3.0).
   1) Phương thức, thủ đoạn: mỗi mục danh mục gồm các cách ghi khác (bẻ khóa, đạp khóa, cạy cửa…);
      nguồn thủ đoạn của từng vụ: chọn theo danh mục / máy đọc từ mô tả (chờ xác nhận) / chưa xác định.
      Kết quả máy đọc được TÍNH VÀO, gắn nhãn, có ô tích để bỏ.
   2) Khoảng thời gian: tuần này, tuần trước, N ngày qua, tháng trước, quý trước.
   3) Thời hạn: ý mới "Thời hạn" (sắp đến hạn / quá hạn / trong hạn / không tính hạn), cột Thời hạn,
      xếp mặc định: sắp đến hạn → quá hạn → trong hạn → không tính hạn; bấm tiêu đề cột để xếp như bảng tính.
   Dữ liệu là dữ liệu GIẢ, gắn tất định theo mã vụ. Ngưỡng "sắp đến hạn" 7 ngày là [Đề xuất]. */
(function () {
  'use strict';
  var D = window.TCDC_DATA, VU = D.vu, L = D.luot, DM = D.dm, N = D.soLuot, SO_VU = VU.ma.length;
  var NAY = D.homNay, NGUONG = 7;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function so(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function khongDau(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[’']/g, ''); }
  function bam(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
  function ngan(n) { var d = D.tuSoNgay(n); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2); }

  /* ================================================================ 1. THỦ ĐOẠN
     Cách ghi khác của từng mục danh mục (12 nhóm giả định). [Đề xuất] – chờ từ điển dùng chung. */
  var CACH = [
    ['dùng dao khống chế', 'đe dọa bằng hung khí', 'đánh rồi lấy tài sản', 'dùng vũ lực'],
    ['lẻn vào nhà lúc chủ đi vắng', 'trèo tường vào nhà ban đêm', 'đột nhập lúc nửa đêm', 'nhà vắng người'],
    ['phá khóa', 'bẻ khóa', 'đạp khóa', 'cạy khóa', 'cắt khóa', 'cạy cửa', 'dùng vam phá khóa', 'vam phá khóa', 'đột nhập'],
    ['móc túi trên xe buýt', 'rạch túi trên xe khách', 'móc túi trên tàu hỏa'],
    ['giả danh công an gọi điện', 'giả cán bộ viện kiểm sát', 'mạo danh cơ quan chức năng', 'gọi điện giả công an'],
    ['dụ đầu tư sàn ảo', 'tuyển cộng tác viên online', 'làm nhiệm vụ nhận hoa hồng', 'lừa qua mạng xã hội', 'lừa qua facebook', 'lừa qua zalo'],
    ['kê khống', 'hợp thức hóa hóa đơn', 'lập chứng từ khống', 'lập hồ sơ khống'],
    ['lợi dụng chức vụ rút tiền quỹ', 'nhận tiền để bỏ qua vi phạm', 'nhận quà để ký'],
    ['ngụy trang trong thùng hàng', 'cất giấu trong bao bì', 'giấu trong hàng hóa'],
    ['đánh hội đồng', 'băng nhóm', 'có người cảnh giới', 'theo nhóm'],
    ['thuê tài khoản ngân hàng', 'mua tài khoản để nhận tiền', 'chuyển qua nhiều tài khoản', 'ví điện tử trung gian'],
    [], []
  ];
  var DUOI = {
    'Giết người': 'gây tử vong cho bị hại', 'Cố ý gây thương tích': 'gây thương tích cho bị hại', 'Cướp tài sản': 'chiếm đoạt tài sản',
    'Cướp giật tài sản': 'rồi bỏ chạy', 'Trộm cắp tài sản': 'lấy tài sản của bị hại', 'Lừa đảo chiếm đoạt tài sản': 'chiếm đoạt tiền của bị hại',
    'Sử dụng mạng máy tính chiếm đoạt tài sản': 'chiếm đoạt tiền trong tài khoản', 'Tham ô tài sản': 'chiếm đoạt tiền quỹ'
  };
  /* nguồn: 0 chọn theo danh mục khi nhập · 1 máy đọc từ mô tả (chờ xác nhận) · 2 chưa xác định · 3 đã xác nhận · 4 đã loại kết quả máy */
  VU.tdNguon = new Uint8Array(SO_VU); VU.tdTin = new Uint8Array(SO_VU); VU.tdCach = new Int8Array(SO_VU);
  for (var v = 0; v < SO_VU; v++) {
    var td = VU.td[v], ma = VU.ma[v], ds = CACH[td] || [];
    VU.tdCach[v] = ds.length ? Math.floor(bam(ma + '|c') * ds.length) % ds.length : -1;
    if (td === 12) VU.tdNguon[v] = 2;
    else if (!ds.length || bam(ma + '|n') < 0.55) VU.tdNguon[v] = 0;
    else { VU.tdNguon[v] = 1; VU.tdTin[v] = 70 + Math.round(bam(ma + '|t') * 26); }
  }
  function tenToi(v) { return String(DM.toi[VU.toi[v]]).split(' – ')[1] || ''; }
  function moTa(v) {
    if (VU.tdNguon[v] === 2) return 'Nội dung mô tả chưa nêu cách thức thực hiện.';
    var n = DM.cayDB[VU.dd[v]], noi = n.ten + ', ' + DM.cayDB[n.cha].ten, gio = 6 + Math.floor(bam(VU.ma[v] + '|g') * 17);
    var cum = VU.tdCach[v] >= 0 ? CACH[VU.td[v]][VU.tdCach[v]] : DM.thuDoan[VU.td[v]].toLowerCase();
    return 'Khoảng ' + gio + ' giờ ngày ' + D.chuNgay(VU.xayRa[v]) + ', đối tượng ' + cum + ' ' + (DUOI[tenToi(v)] || 'thực hiện hành vi') + ' tại ' + noi + '.';
  }
  function cumCua(v) { return VU.tdCach[v] >= 0 ? CACH[VU.td[v]][VU.tdCach[v]] : ''; }

  /* ================================================================ 2. THỜI HẠN (giả định)
     Vụ đang giải quyết tin báo, đang điều tra thì có hạn; vụ đã kết thúc, tạm đình chỉ, đã chuyển thì không tính hạn.
     muc: 0 sắp đến hạn (còn ≤ 7 ngày) · 1 quá hạn · 2 trong hạn · 3 không tính hạn */
  VU.hanCon = new Int16Array(SO_VU); VU.hanMuc = new Uint8Array(SO_VU);
  for (v = 0; v < SO_VU; v++) {
    var tt = VU.tt[v], h = bam(VU.ma[v] + '|han'), con;
    if (tt !== 0 && tt !== 2) { VU.hanMuc[v] = 3; VU.hanCon[v] = 0; continue; }
    if (h < 0.14) con = -1 - Math.floor(bam(VU.ma[v] + '|q') * 45);
    else if (h < 0.34) con = Math.floor(bam(VU.ma[v] + '|s') * (NGUONG + 1));
    else con = NGUONG + 1 + Math.floor(bam(VU.ma[v] + '|d') * 80);
    VU.hanCon[v] = con; VU.hanMuc[v] = con < 0 ? 1 : con <= NGUONG ? 0 : 2;
  }
  var HAN_GT = ['Sắp đến hạn (còn từ ' + NGUONG + ' ngày trở xuống)', 'Quá hạn', 'Trong hạn (còn trên ' + NGUONG + ' ngày)', 'Không tính hạn (đã kết thúc, tạm đình chỉ, đã chuyển)'];
  var HAN_NOI = ['sắp đến hạn', 'đã quá hạn', 'còn trong hạn', 'không tính hạn'];
  function chuHan(v) {
    if (VU.hanMuc[v] === 3) return '—';
    var c = VU.hanCon[v];
    return c < 0 ? 'Quá hạn ' + (-c) + ' ngày' : c === 0 ? 'Hết hạn hôm nay' : 'Còn ' + c + ' ngày';
  }
  function loaiHan(v) { return VU.tt[v] === 0 ? 'Hạn giải quyết tin báo' : 'Hạn điều tra'; }

  /* ================================================================ 3. KHOẢNG THỜI GIAN */
  function kTuan(lui) {
    var thu = (D.tuSoNgay(NAY).getUTCDay() + 6) % 7, dau = NAY - thu - 7 * lui;
    return [dau, dau + 6];
  }
  function kNgayQua(n) { return [NAY - n + 1, NAY]; }
  function kThangLui(lui) {
    var d = D.tuSoNgay(NAY), m = d.getUTCMonth() + 1 - lui, y = d.getUTCFullYear();
    while (m < 1) { m += 12; y--; }
    var dau = D.soNgay(1, m, y), cuoi = (m === 12 ? D.soNgay(1, 1, y + 1) : D.soNgay(1, m + 1, y)) - 1;
    return [dau, cuoi];
  }
  function kQuyLui(lui) {
    var d = D.tuSoNgay(NAY), q = Math.ceil((d.getUTCMonth() + 1) / 3) - lui, y = d.getUTCFullYear();
    while (q < 1) { q += 4; y--; }
    var dau = D.soNgay(1, q * 3 - 2, y), cuoi = (q === 4 ? D.soNgay(1, 1, y + 1) : D.soNgay(1, q * 3 + 1, y)) - 1;
    return [dau, cuoi];
  }
  function tenKhoang(tu, den) {
    function la(k) { return k[0] === tu && k[1] === den; }
    var nam = D.tuSoNgay(den).getUTCFullYear(), dk = ' (' + ngan(tu) + '–' + ngan(den) + '/' + nam + ')';
    if (la(kTuan(0))) return 'trong tuần này' + dk;
    if (la(kTuan(1))) return 'trong tuần trước' + dk;
    if (den === NAY && tu <= NAY && NAY - tu + 1 <= 120 && NAY - tu + 1 !== 1) return 'trong ' + (NAY - tu + 1) + ' ngày qua' + dk;
    return '';
  }

  var H = window.H31 = { gomMay: true, NGUONG: NGUONG, CACH: CACH, HAN_GT: HAN_GT, HAN_NOI: HAN_NOI, chuHan: chuHan, kTuan: kTuan, kNgayQua: kNgayQua, tenKhoang: tenKhoang, moTa: moTa };

  /* --- bộ hiểu câu: cụm từ thêm (cách ghi thủ đoạn, thời hạn), không lặp cụm đã có */
  H.cumThem = function (CUM) {
    var co = {};
    CUM.forEach(function (c) { c[0].split('|').forEach(function (w) { co[w] = 1; }); });
    var them = [];
    CACH.forEach(function (ds, k) {
      var w = ds.map(khongDau).filter(function (x) { return !co[x]; });
      if (w.length) them.push([w.join('|'), 'thuDoan', [k]]);
    });
    them.push(['sap den han|sap het han|gan het han|gan den han|sap qua han', 'hanTT', [0]]);
    them.push(['da qua han|bi qua han|qua han|tre han|cham han', 'hanTT', [1]]);
    them.push(['con trong han|trong han|con han|chua qua han|chua den han', 'hanTT', [2]]);
    return them;
  };
  /* dải chọn nhanh trong hộp chọn ngày: tuần, 7 ngày, tháng, quý, năm */
  H.nhanh = function (cu) {
    var c = {}; cu.forEach(function (x) { c[x[0]] = x; });
    return [['Tuần này', kTuan(0)], ['Tuần trước', kTuan(1)], ['7 ngày qua', kNgayQua(7)], ['30 ngày qua', kNgayQua(30)],
      c['Tháng này'], ['Tháng trước', kThangLui(1)], c['Quý này'], ['Quý trước', kQuyLui(1)],
      c['6 tháng đầu năm nay'], c['Năm nay'], c['Năm ngoái']].filter(Boolean);
  };

  /* --- cột kết quả */
  H.duoiTD = function (v) { return VU.tdNguon[v] === 1 ? ' ⟨máy trích⟩' : ''; };
  H.cotDong = function (ds, vu, dk, ct) {
    var coTD = dk.some(function (d) { return d.id === 'thuDoan'; }), coHan = dk.some(function (d) { return d.id === 'hanTT'; });
    ds = ds.filter(function (id) { return id !== 'thuDoan' && id !== 'hanTT'; });
    if (vu || coHan || ct === 'doituong') ds.unshift('hanTT');
    if (coTD) ds.unshift('thuDoan');
    return ds.slice(0, 5);
  };
  /* ô bảng: chữ thời hạn có màu, thủ đoạn máy trích có nhãn */
  H.o = function (x) {
    var m;
    if ((m = /^(.*) ⟨máy trích⟩$/.exec(x))) return '<td>' + esc(m[1]) + ' <span class="badge badge--warn" title="Máy đọc từ mô tả trong hồ sơ – chờ người xác nhận">Máy trích</span></td>';
    if ((m = /^Quá hạn (\d+) ngày$/.exec(x))) return '<td class="kn"><span class="h31-han h31-han--err">' + esc(x) + '</span></td>';
    if (x === 'Hết hạn hôm nay') return '<td class="kn"><span class="h31-han h31-han--err">' + esc(x) + '</span></td>';
    if ((m = /^Còn (\d+) ngày$/.exec(x))) return '<td class="kn"><span class="h31-han' + (+m[1] <= NGUONG ? ' h31-han--warn' : '') + '">' + esc(x) + '</span></td>';
    return '';
  };

  /* --- xếp kết quả */
  function khoaO(x) {
    var s = String(x == null ? '' : x).replace(/ ⟨[^⟩]*⟩$/, ''), m;
    if (s === '' || s === '—') return null;
    if ((m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s))) return D.soNgay(+m[1], +m[2], +m[3]);
    if ((m = /^Quá hạn (\d+) ngày$/.exec(s))) return -(+m[1]);
    if (s === 'Hết hạn hôm nay') return 0;
    if ((m = /^Còn (\d+) ngày$/.exec(s))) return +m[1];
    if ((m = /^(\d+) \/ \d+$/.exec(s))) return +m[1];
    if (/^[\d.]+$/.test(s)) return +s.replace(/\./g, '');
    if ((m = /^(\d+) tuổi$/.exec(s))) return +m[1];
    return s;
  }
  function vuCua(ct, kx) { return ct === 'hoso' ? kx.u : ct === 'doituong' ? L.vu[kx.i] : -1; }
  H.sapXep = function (kq, S) {
    var ds = kq.khoa, ct = S.chuThe, j = S.sx ? kq.dau.indexOf(S.sx.ten) : -1, k;
    if (j < 0 && S.sx) S.sx = null;
    if (!ds.length) return kq;
    var goc = ds.map(function (kx, i) { return { kx: kx, i: i }; });
    if (j >= 0) {
      var chieu = S.sx.chieu;
      goc.forEach(function (g) { g.k = khoaO(kq.o(g.kx)[j]); });
      goc.sort(function (a, b) {
        if (a.k === null && b.k === null) return a.i - b.i;
        if (a.k === null) return 1;
        if (b.k === null) return -1;
        var c = (typeof a.k === 'number' && typeof b.k === 'number') ? a.k - b.k : String(a.k).localeCompare(String(b.k), 'vi');
        return c * chieu || a.i - b.i;
      });
    } else if (ct === 'hoso' || ct === 'doituong') {
      /* mặc định: sắp đến hạn (còn ít ngày nhất) → quá hạn (quá lâu nhất) → trong hạn → không tính hạn */
      goc.forEach(function (g) { var v2 = vuCua(ct, g.kx); g.h = VU.hanMuc[v2]; g.c = VU.hanCon[v2]; });
      goc.sort(function (a, b) { return a.h - b.h || a.c - b.c || a.i - b.i; });
    } else return kq;
    for (k = 0; k < goc.length; k++) ds[k] = goc[k].kx;
    return kq;
  };
  H.tieuDe = function (x, k, S) {
    var on = S.sx && S.sx.ten === x, mac = !S.sx && x === 'Thời hạn' && (S.chuThe === 'hoso' || S.chuThe === 'doituong');
    var mui = on ? (S.sx.chieu > 0 ? '▲' : '▼') : mac ? '▲' : '↕';
    var tt = mac ? 'Đang xếp: sắp đến hạn trước, rồi quá hạn, trong hạn. Bấm để xếp theo số ngày.' : 'Bấm để xếp theo cột này; bấm lần nữa để đảo chiều.';
    return '<th data-h31-sx="' + esc(x) + '" title="' + esc(tt) + '" class="h31-sx' + (k === 0 ? ' sticky' : '') + '">' + esc(x) +
      '<span class="h31-sx__m' + (on || mac ? ' is-on' : '') + '">' + mui + '</span></th>';
  };

  /* --- dải số to ngay dưới con số kết quả: thời hạn của các vụ khớp + thủ đoạn máy trích */
  H.veDai = function (S, f, dk) {
    var el = document.getElementById('dc_h31Dai');
    if (!el) return;
    if (!f) { el.hidden = true; el.innerHTML = ''; return; }
    var thay = new Uint8Array(SO_VU), dem = [0, 0, 0, 0], may = 0, i, v2, tong = 0;
    var coTD = dk.some(function (d) { return d.id === 'thuDoan'; });
    for (i = 0; i < N; i++) if (f[i]) { v2 = L.vu[i]; if (!thay[v2]) { thay[v2] = 1; dem[VU.hanMuc[v2]]++; tong++; if (VU.tdNguon[v2] === 1) may++; } }
    var dHan = null; dk.forEach(function (d) { if (d.id === 'hanTT') dHan = d; });
    var dang = dHan && dHan.chon.length === 1 ? dHan.chon[0] : -1;
    function nut(m, cls, ten) {
      return '<button type="button" class="h31-dai__b' + (cls && dem[m] ? ' h31-dai__b--' + cls : '') + (dang === m ? ' is-on' : '') + '" data-h31-han="' + m + '"' +
        ' title="Bấm để chỉ lấy các vụ ' + HAN_NOI[m] + '; bấm lần nữa để bỏ"><span class="h31-dai__n">' + so(dem[m]) + '</span><span class="h31-dai__l">' + ten + '</span></button>';
    }
    var h = '<div class="h31-dai__r"><span class="h31-dai__t">Thời hạn của ' + so(tong) + ' vụ' + (S.chuThe === 'hoso' ? '' : ' liên quan') + ':</span>' +
      nut(0, 'warn', 'Sắp đến hạn') + nut(1, 'err', 'Quá hạn') + nut(2, '', 'Trong hạn') +
      '<span class="h31-dai__t">' + so(dem[3]) + ' vụ không tính hạn</span>' +
      (S.sx ? '<button type="button" class="btn btn--tiny h31-dai__sx" data-h31-sxbo="1">Về xếp theo thời hạn</button>'
        : (S.chuThe === 'hoso' || S.chuThe === 'doituong' ? '<span class="h31-dai__sx">Đang xếp: sắp đến hạn → quá hạn → trong hạn</span>' : '')) + '</div>';
    if (coTD) {
      h += '<div class="h31-dai__r h31-dai__may">' + (H.gomMay
        ? '<span class="badge badge--warn">Máy trích</span><span>Trong ' + so(tong) + ' vụ có <b>' + so(may) + '</b> vụ máy đọc thủ đoạn từ mô tả, chờ xác nhận.</span>'
        : '<span>Đang không tính các vụ máy đọc thủ đoạn từ mô tả.</span>') + H.oMay() + '</div>';
    }
    el.innerHTML = h; el.hidden = false;
  };
  H.oMay = function () {
    return '<label class="chk h31-may" title="Hồ sơ cũ ghi thủ đoạn tự do (phá khóa, bẻ khóa, đạp khóa…). Máy đọc mô tả và quy về một mục danh mục; kết quả cần người xác nhận.">' +
      '<input type="checkbox" data-h31-may="1"' + (H.gomMay ? ' checked' : '') + '>Gồm cả vụ máy đọc thủ đoạn từ mô tả (chờ xác nhận)</label>';
  };

  /* --- câu nói lại: mục thủ đoạn gồm cả các cách ghi nào */
  function cachHienThi(k) { return CACH[k] || []; }
  H.sauCau = function (S, d) {
    var el = document.getElementById('dc_h31Cach');
    if (!el) return;
    if (!d || !d.chon.length || d.loaiTru) { el.hidden = true; el.innerHTML = ''; return; }
    var go = (S.cachGhi || []), h = d.chon.slice(0, 3).map(function (k) {
      var ds = cachHienThi(k), daGo = [];
      go.forEach(function (w) { ds.forEach(function (x) { if (khongDau(x) === w && daGo.indexOf(x) < 0) daGo.push(x); }); });
      return '<li>Mục <b>“' + esc(DM.thuDoan[k]) + '”</b>' + (ds.length ? ' gồm cả các cách ghi: ' + ds.map(function (x) { return '“' + esc(x) + '”'; }).join(', ') + '.' : '.') +
        (daGo.length ? ' Chữ ' + daGo.map(function (x) { return '“' + esc(x) + '”'; }).join(', ') + ' trong câu được hiểu là mục này.' : '') + '</li>';
    }).join('');
    el.innerHTML = '<ul class="h31-cach__ds">' + h + '</ul><p class="nl-nho">' + (H.gomMay
      ? 'Kết quả gồm cả vụ chỉ ghi thủ đoạn trong mô tả, do máy đọc và quy về mục danh mục – có nhãn “Máy trích”, chờ xác nhận. Bỏ bằng ô tích dưới con số kết quả.'
      : 'Đang không tính các vụ máy đọc thủ đoạn từ mô tả.') + '</p>';
    el.hidden = false;
  };
  /* --- hộp chọn thủ đoạn: ô tích máy trích + cách ghi của mục đang chọn */
  H.hopTD = function (d) {
    var ds = (d && d.chon || []).slice(0, 2).filter(function (k) { return cachHienThi(k).length; }).map(function (k) {
      return '<p class="nl-nho h31-hop__c">“' + esc(DM.thuDoan[k]) + '” gồm cả: ' + cachHienThi(k).map(esc).join(', ') + '.</p>';
    }).join('');
    return '<div class="h31-hop">' + ds + H.oMay() + '</div>';
  };

  /* --- ngăn xem nhanh: thời hạn + thủ đoạn có nguồn, mô tả gốc, nút xác nhận */
  function khoiNgan(v) {
    var ng = VU.tdNguon[v], cum = cumCua(v), mt = esc(moTa(v));
    var nhan = ng === 0 ? '<span class="badge">Chọn theo danh mục khi nhập</span>'
      : ng === 1 ? '<span class="badge badge--warn">Máy trích – chờ xác nhận · tin cậy ' + VU.tdTin[v] + '%</span>'
      : ng === 3 ? '<span class="badge badge--pri">Đã xác nhận</span>'
      : ng === 4 ? '<span class="badge badge--err">Đã loại kết quả máy – chờ chọn lại theo danh mục</span>'
      : '<span class="badge">Chưa xác định</span>';
    if (cum && (ng === 1 || ng === 3 || ng === 4)) mt = mt.replace(esc(cum), '<mark class="h31-mark">' + esc(cum) + '</mark>');
    var han = VU.hanMuc[v] === 3 ? 'Không tính hạn – vụ ' + esc(DM.trangThai[VU.tt[v]].toLowerCase())
      : esc(loaiHan(v)) + ': <span class="h31-han' + (VU.hanMuc[v] === 1 || VU.hanCon[v] === 0 ? ' h31-han--err' : VU.hanMuc[v] === 0 ? ' h31-han--warn' : '') + '">' + esc(chuHan(v)) + '</span>' +
        ' <span class="h31-td__k h31-inline">(hạn ' + D.chuNgay(NAY + VU.hanCon[v]) + ')</span>';
    return '<div class="h31-td" data-h31-vu="' + v + '"><div class="h31-td__h"><b>Vụ ' + esc(VU.ma[v]) + '</b></div>' +
      '<div class="h31-td__dong">' + han + '</div>' +
      '<div class="h31-td__h h31-td__h2"><b>Phương thức, thủ đoạn</b>' + nhan + '</div>' +
      '<div class="h31-td__v">' + esc(DM.thuDoan[VU.td[v]]) + '</div>' +
      '<div class="h31-td__m"><span class="h31-td__k">Mô tả trong hồ sơ</span>“' + mt + '”</div>' +
      (ng === 1 ? '<div class="h31-td__a"><span class="t12">Máy đọc cụm “' + esc(cum) + '” và quy về mục “' + esc(DM.thuDoan[VU.td[v]]) + '”. Đúng không?</span>' +
        '<button type="button" class="btn h31-nut" data-h31-td="bo" data-v="' + v + '">Không đúng</button>' +
        '<button type="button" class="btn btn--pri h31-nut" data-h31-td="xn" data-v="' + v + '">Xác nhận</button></div>' : '') + '</div>';
  }
  /* ngày trước 01/01/2020 (ngày sinh): hàm đổi ngày của dữ liệu thử trả chuỗi rỗng cho số âm */
  H.chuNgayDu = function (n) {
    if (n == null) return '';
    var d = D.tuSoNgay(n);
    return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear();
  };
  H.sauNgan = function (ct, kx, body) {
    var v2 = vuCua(ct, kx);
    if (v2 < 0 || !body) return;
    body.insertAdjacentHTML('afterbegin', khoiNgan(v2));
  };

  /* --- sự kiện */
  function NL() { return window.__NL; }
  document.addEventListener('click', function (e) {
    var b, nl = NL();
    if (!nl) return;
    var S = nl.S;
    if ((b = e.target.closest('[data-h31-sx]'))) {
      var ten = b.getAttribute('data-h31-sx');
      if (S.sx && S.sx.ten === ten) S.sx = S.sx.chieu > 0 ? { ten: ten, chieu: -1 } : null;
      else S.sx = { ten: ten, chieu: 1 };
      S.trang = 1; nl.ve(); return;
    }
    if (e.target.closest('[data-h31-sxbo]')) { S.sx = null; S.trang = 1; nl.ve(); return; }
    if ((b = e.target.closest('[data-h31-han]'))) {
      var m = +b.getAttribute('data-h31-han'), d = nl.dkCua('hanTT');
      if (d && d.chon.length === 1 && d.chon[0] === m) S.dk = S.dk.filter(function (x) { return x.id !== 'hanTT'; });
      else { if (!d) { d = nl.dkMoi('hanTT'); S.dk.push(d); } d.chon = [m]; d.loaiTru = false; }
      S.trang = 1; S.daChon = true; nl.ve(); return;
    }
    if ((b = e.target.closest('[data-h31-td]'))) {
      var v3 = +b.getAttribute('data-v'), ok = b.getAttribute('data-h31-td') === 'xn';
      if (VU.tdNguon[v3] !== 1) return;
      if (ok) VU.tdNguon[v3] = 3;
      else {
        VU.tdNguon[v3] = 4; VU.td[v3] = 12;
        var cot = nl.TC_ID.thuDoan.cot;
        for (var i = 0; i < N; i++) if (L.vu[i] === v3) cot[i] = 12;
      }
      var khoi = b.closest('.h31-td');
      nl.ve();
      if (khoi) khoi.outerHTML = khoiNgan(v3);
      if (window.DS && DS.toast) DS.toast(ok ? 'Đã xác nhận thủ đoạn của vụ ' + VU.ma[v3] + ' – đưa vào dữ liệu đã chuẩn hóa'
        : 'Đã loại kết quả máy đọc; vụ ' + VU.ma[v3] + ' chờ chọn lại thủ đoạn theo danh mục');
    }
  });
  document.addEventListener('change', function (e) {
    if (!e.target.getAttribute || !e.target.getAttribute('data-h31-may')) return;
    H.gomMay = !!e.target.checked;
    var nl = NL(); if (nl) nl.capNhat();
  });

  /* cửa cho bộ kiểm thử: phép đếm độc lập, đọc thẳng dữ liệu gốc */
  H.docLap = {
    /* bị can nam · trộm cắp · thủ đoạn mục k · xảy ra ở tỉnh gốc t · trong [tu, den] · cán bộ c (−1 = mọi người) */
    viDuKetHop: function (k, t, tu, den, c, gomMay) {
      var ng = {}, dem = 0, may = {};
      for (var i = 0; i < N; i++) {
        var v3 = L.vu[i], p = L.ng[i];
        if (VU.kin[v3] || D.nguoi.gioi[p] !== 0 || VU.toi[v3] !== 4 || VU.td[v3] !== k) continue;
        if (!gomMay && VU.tdNguon[v3] === 1) continue;
        var n = VU.dd[v3]; while (DM.cayDB[n].cha >= 0) n = DM.cayDB[n].cha;
        if (n !== t || VU.xayRa[v3] < tu || VU.xayRa[v3] > den) continue;
        if (c >= 0 && VU.cb[v3] !== c) continue;
        if (!ng[p]) { ng[p] = 1; dem++; }
        if (VU.tdNguon[v3] === 1) may[v3] = 1;
      }
      return [dem, Object.keys(may).length];
    },
    hanTheoMuc: function (m, loaiHS) {
      var n = 0;
      for (var v3 = 0; v3 < SO_VU; v3++) {
        if (VU.kin[v3] || VU.hanMuc[v3] !== m) continue;
        if (loaiHS === 1 && VU.khoiTo[v3] < 0) continue;
        if (loaiHS === 0 && VU.khoiTo[v3] >= 0) continue;
        n++;
      }
      return n;
    },
    tiepNhanTrong: function (tu, den, loaiHS) {
      var n = 0;
      for (var v3 = 0; v3 < SO_VU; v3++) {
        if (VU.kin[v3] || VU.tiepNhan[v3] < tu || VU.tiepNhan[v3] > den) continue;
        if (loaiHS === 0 && VU.khoiTo[v3] >= 0) continue;
        n++;
      }
      return n;
    }
  };
})();


/* B-387 v3.0 – Tra cứu bằng câu gần ngôn ngữ tự nhiên, NHIỀU CHIỀU như các tab của Tra cứu tổng hợp v6.0.
   "Chiều" = thứ đem ra tìm: đối tượng · vụ việc · vụ án · cán bộ · đơn vị · văn bản tố tụng ·
   khiếu nại, tố cáo · truy nã · truy tìm · tài khoản nghi vấn.
   Mọi chiều nối với nhau QUA HỒ SƠ (một mã vụ việc/vụ án xuyên suốt – D-32), nên điều kiện của chiều này
   dùng được để tìm chiều khác: "cán bộ thụ lý vụ án giết người", "vụ án có lệnh khám xét", "văn bản của vụ lừa đảo".
   Bộ hiểu câu là TỪ ĐIỂN + LUẬT chạy trong trang, không gọi dịch vụ ngoài, không dùng AI. */
(function () {
  'use strict';
  var D = window.TCDC_DATA, L = D.luot, NG = D.nguoi, VU = D.vu, DM = D.dm, CON = D.con, N = D.soLuot, SO_VU = VU.ma.length;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function so(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function khongDau(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[’']/g, ''); }
  function ic(ten, cls) { return window.DS && DS.ic ? DS.ic(ten, cls || 'ic--14') : ''; }
  function thuong(x) { return x.charAt(0).toLowerCase() + x.slice(1); }
  function hoa(x) { return x.charAt(0).toUpperCase() + x.slice(1); }

  /* ---------- mốc thời gian ---------- */
  var NAY = D.tuSoNgay(D.homNay), NAM_NAY = NAY.getUTCFullYear(), THANG_NAY = NAY.getUTCMonth() + 1;
  var LA_MA = ['I', 'II', 'III', 'IV'];
  function cuoiThang(m, y) { return (m === 12 ? D.soNgay(1, 1, y + 1) : D.soNgay(1, m + 1, y)) - 1; }
  function kThang(m, y) { return [D.soNgay(1, m, y), cuoiThang(m, y)]; }
  function kQuy(q, y) { return [D.soNgay(1, q * 3 - 2, y), cuoiThang(q * 3, y)]; }
  function kNam(y) { return [D.soNgay(1, 1, y), D.soNgay(31, 12, y)]; }
  function chuKhoangNgay(tu, den) {
    if (tu != null && den != null) {
      var a = D.tuSoNgay(tu), b = D.tuSoNgay(den), y = a.getUTCFullYear(), m = a.getUTCMonth() + 1;
      if (a.getUTCDate() === 1 && b.getUTCFullYear() === y) {
        if (m === 1 && den === D.soNgay(31, 12, y)) return 'trong năm ' + y;
        if (m === 1 && den === D.soNgay(30, 6, y)) return 'trong 6 tháng đầu năm ' + y;
        if (m === 7 && den === D.soNgay(31, 12, y)) return 'trong 6 tháng cuối năm ' + y;
        if (den === cuoiThang(m, y)) return 'trong tháng ' + m + '/' + y;
        if (m % 3 === 1 && den === cuoiThang(m + 2, y)) return 'trong quý ' + LA_MA[(m - 1) / 3] + '/' + y;
      }
      if (window.H31) { var w31 = H31.tenKhoang(tu, den); if (w31) return w31; }
      return 'từ ' + D.chuNgay(tu) + ' đến ' + D.chuNgay(den);
    }
    return tu != null ? 'từ ' + D.chuNgay(tu) + ' đến nay' : 'đến hết ' + D.chuNgay(den);
  }
  var BANG_TUOI = [[0, 13, 'Dưới 14 tuổi'], [14, 15, '14–15 tuổi'], [16, 17, '16–17 tuổi'], [18, 30, '18–30 tuổi'],
    [31, 45, '31–45 tuổi'], [46, 60, '46–60 tuổi'], [61, 200, 'Trên 60 tuổi']];
  function nhomTuoi(t) { for (var i = 0; i < BANG_TUOI.length; i++) if (t <= BANG_TUOI[i][1]) return i; return BANG_TUOI.length - 1; }
  function chuKhoangTuoi(a, b) {
    if ((a == null || a <= 0) && b != null) return 'dưới ' + (b + 1) + ' tuổi';
    if (a != null && (b == null || b >= 200)) return 'từ ' + a + ' tuổi trở lên';
    if (a === b) return a + ' tuổi';
    return 'từ ' + a + ' đến ' + b + ' tuổi';
  }

  /* ---------- các MIỀN dữ liệu: L = lượt (một đối tượng trong một vụ); còn lại là bảng con của vụ ---------- */
  var VB = CON.VB, KN = CON.KN, TN = CON.TN, TT = CON.TT, TK = CON.TK;
  var MIEN = {
    L: { n: N, vu: L.vu, ten: '' },
    VB: { n: VB.so.length, vu: VB.vu, ten: 'văn bản tố tụng' },
    KN: { n: KN.ma.length, vu: KN.vu, ten: 'khiếu nại, tố cáo' },
    TN: { n: TN.so.length, vu: TN.vu, luot: TN.luot, ten: 'quyết định truy nã' },
    TT: { n: TT.so.length, vu: TT.vu, ten: 'trường hợp truy tìm' },
    TK: { n: TK.so.length, vu: TK.vu, ten: 'tài khoản nghi vấn' }
  };
  /* Phạm vi và vùng mật: bản ghi thuộc hồ sơ khép kín bị loại khỏi MỌI phép đếm, ở MỌI miền. */
  Object.keys(MIEN).forEach(function (m) {
    var M = MIEN[m]; M.trong = new Uint8Array(M.n);
    for (var r = 0; r < M.n; r++) M.trong[r] = VU.kin[M.vu[r]] ? 0 : 1;
  });

  /* ---------- CHIỀU = thứ đem ra tìm ---------- */
  var CT = {
    doituong: { ten: 'đối tượng', mien: 'L', mo: 'Đối tượng', moTa: 'người trong vụ việc, vụ án' },
    hoso: { ten: 'vụ việc, vụ án', mien: 'L' },
    canbo: { ten: 'cán bộ', mien: 'L', mo: 'Cán bộ', moTa: 'ai đang thụ lý' },
    donvi: { ten: 'đơn vị', mien: 'L', mo: 'Đơn vị', moTa: 'nơi nào đang thụ lý' },
    vanban: { ten: 'văn bản tố tụng', mien: 'VB', mo: 'Văn bản tố tụng', moTa: 'quyết định, lệnh, kết luận, biên bản' },
    kntc: { ten: 'khiếu nại, tố cáo', mien: 'KN', mo: 'Khiếu nại, tố cáo', moTa: 'đơn liên quan đến vụ việc, vụ án' },
    truyna: { ten: 'quyết định truy nã', mien: 'TN', mo: 'Truy nã', moTa: 'đối tượng bị truy nã' },
    truytim: { ten: 'trường hợp truy tìm', mien: 'TT', mo: 'Truy tìm', moTa: 'người, tang vật đang truy tìm' },
    taikhoan: { ten: 'tài khoản nghi vấn', mien: 'TK', mo: 'Tài khoản nghi vấn', moTa: 'tài khoản ngân hàng liên quan' }
  };
  /* thứ tự bày trong hộp "Muốn tìm gì?" – đúng 10 lối như các tab của v6.0 */
  var LOI_VAO = [['doituong'], ['hoso', 0, 'Vụ việc', 'tin báo, tố giác chưa khởi tố vụ án'], ['hoso', 1, 'Vụ án', 'đã khởi tố'], ['canbo'], ['donvi'],
    ['vanban'], ['kntc'], ['truyna'], ['truytim'], ['taikhoan']];

  /* ---------- các ý tra cứu được ----------
     mien: miền dữ liệu · cap 'vu' = thuộc về hồ sơ · cau: mẫu chữ ({v} = phần bấm được) · noi: cách nói từng giá trị
     hoi: câu hỏi khi đang tìm chính miền đó · hoiNgoai: câu hỏi khi đang tìm thứ khác · nhom: các ý đổi vai cho nhau */
  var TC = [
    { id: 'hoTen', ten: 'Họ tên', kieu: 'chu', cau: 'tên có chữ {v}', lay: function (i) { return NG.ten[L.ng[i]]; } },
    { id: 'cccd', ten: 'Số CCCD', kieu: 'chu', cau: 'số CCCD có {v}', lay: function (i) { return NG.cccd[L.ng[i]]; } },
    { id: 'maDT', ten: 'Mã đối tượng', kieu: 'chu', cau: 'mã đối tượng {v}', lay: function (i) { return NG.ma[L.ng[i]]; } },
    { id: 'gioi', ten: 'Giới tính', kieu: 'ds', gt: DM.gioi, thuTu: true, cau: 'là {v}', noi: ['nam', 'nữ'], hoi: 'Nam hay nữ?', lay: function (i) { return NG.gioi[L.ng[i]]; } },
    { id: 'tuoi', ten: 'Độ tuổi hiện tại', kieu: 'khoang', nhom: 'tuoi', vai: 'Tuổi hiện nay', cau: 'hiện {v}', hoi: 'Bao nhiêu tuổi?', lay: function (i) { return D.tuoiNay[L.ng[i]]; } },
    { id: 'tuoiHV', ten: 'Tuổi khi thực hiện hành vi', kieu: 'khoang', nhom: 'tuoi', vai: 'Tuổi khi thực hiện hành vi', cau: 'khi thực hiện hành vi {v}', lay: function (i) { return L.tuoiHV[i]; } },
    { id: 'danToc', ten: 'Dân tộc', kieu: 'ds', gt: DM.danToc, cau: 'dân tộc {v}', hoi: 'Dân tộc gì?', phu: true, lay: function (i) { return NG.danToc[L.ng[i]]; } },
    { id: 'quocTich', ten: 'Quốc tịch', kieu: 'ds', gt: DM.quocTich, cau: 'quốc tịch {v}', cauTru: 'quốc tịch khác {v}', hoi: 'Quốc tịch gì?', phu: true, lay: function (i) { return NG.quocTich[L.ng[i]]; } },
    { id: 'thuongTru', ten: 'Nơi thường trú', kieu: 'cay', cay: DM.cayDB, nhom: 'noi', vai: 'Nơi đối tượng thường trú', cau: 'thường trú tại {v}', hoi: 'Thường trú ở đâu?', lay: function (i) { return NG.tt[L.ng[i]]; } },
    { id: 'bpnc', ten: 'Biện pháp ngăn chặn hiện tại', kieu: 'ds', gt: DM.bpnc, cau: '{v}', noi: ['không bị áp dụng biện pháp ngăn chặn', 'đang bị tạm giữ', 'đang bị tạm giam', 'đang bị cấm đi khỏi nơi cư trú', 'đang bị tạm hoãn xuất cảnh', 'đang được bảo lĩnh'], hoi: 'Đang bị áp dụng biện pháp gì?', phu: true, lay: function (i) { return L.bpnc[i]; } },
    { id: 'truyNa', ten: 'Trạng thái truy nã', kieu: 'ds', gt: DM.truyNa, thuTu: true, cau: '{v}', noi: ['không bị truy nã', 'đang bị truy nã', 'đang chờ đình nã', 'đã đình nã'], hoi: 'Có bị truy nã không?', phu: true, lay: function (i) { return L.truyNa[i]; } },
    /* --- thuộc về hồ sơ --- */
    { id: 'loaiHS', ten: 'Vụ việc hay vụ án', kieu: 'ds', gt: ['Vụ việc – chưa khởi tố vụ án', 'Vụ án – đã khởi tố'], thuTu: true, cap: 'vu', hoi: 'Vụ việc hay vụ án?', lay: function (i) { return VU.khoiTo[L.vu[i]] >= 0 ? 1 : 0; } },
    { id: 'maVu', ten: 'Mã vụ việc/vụ án', kieu: 'chu', cap: 'vu', cau: 'có mã {v}', lay: function (i) { return VU.ma[L.vu[i]]; } },
    { id: 'toi', ten: 'Tội danh (điều)', kieu: 'ds', gt: DM.toi, thuTu: true, cap: 'vu', cau: 'về tội {v}', thuong: true, hoi: 'Tội danh gì?', lay: function (i) { return VU.toi[L.vu[i]]; } },
    { id: 'mucDo', ten: 'Mức độ nghiêm trọng', kieu: 'ds', gt: DM.mucDo, thuTu: true, cap: 'vu', cau: 'mức độ {v}', thuong: true, hoi: 'Mức độ nghiêm trọng?', phu: true, lay: function (i) { return L.md[i]; } },
    { id: 'thuDoan', ten: 'Phương thức, thủ đoạn', kieu: 'ds', gt: DM.thuDoan, cap: 'vu', cau: 'bằng thủ đoạn {v}', thuong: true, hoi: 'Thủ đoạn gì?', lay: function (i) { return VU.td[L.vu[i]]; } },
    { id: 'diaDiem', ten: 'Địa điểm xảy ra', kieu: 'cay', cay: DM.cayDB, cap: 'vu', nhom: 'noi', vai: 'Nơi xảy ra vụ việc', cau: 'xảy ra tại {v}', hoi: 'Xảy ra ở đâu?', lay: function (i) { return VU.dd[L.vu[i]]; } },
    { id: 'donVi', ten: 'Đơn vị thụ lý', kieu: 'cay', cay: DM.cayDV, cap: 'vu', cau: 'do {v} thụ lý', cauCT: { canbo: 'tại {v}', donvi: 'tại {v}' }, hoi: 'Đơn vị nào thụ lý?', hoiCT: { canbo: 'Thuộc đơn vị nào?', donvi: 'Đơn vị nào?' }, lay: function (i) { return VU.dv[L.vu[i]]; } },
    { id: 'canBo', ten: 'Cán bộ thụ lý', kieu: 'ds', gt: DM.canBo, cap: 'vu', cau: 'do cán bộ {v} thụ lý', cauCT: { canbo: 'giao cho {v}' }, hoi: 'Cán bộ nào thụ lý?', hoiCT: { canbo: 'Cán bộ tên gì?' }, phu: true, lay: function (i) { return VU.cb[L.vu[i]]; } },
    { id: 'ngayTiepNhan', ten: 'Ngày tiếp nhận', kieu: 'ngay', cap: 'vu', nhom: 'ngay', vai: 'Ngày tiếp nhận', cau: 'tiếp nhận {v}', hoi: 'Khi nào?', lay: function (i) { return VU.tiepNhan[L.vu[i]]; } },
    { id: 'ngayXayRa', ten: 'Ngày xảy ra', kieu: 'ngay', cap: 'vu', nhom: 'ngay', vai: 'Ngày xảy ra', cau: 'xảy ra {v}', lay: function (i) { return VU.xayRa[L.vu[i]]; } },
    { id: 'ngayKhoiTo', ten: 'Ngày khởi tố', kieu: 'ngay', cap: 'vu', nhom: 'ngay', vai: 'Ngày khởi tố', cau: 'khởi tố {v}', lay: function (i) { return VU.khoiTo[L.vu[i]]; } },
    { id: 'trangThai', ten: 'Trạng thái', kieu: 'ds', gt: DM.trangThai, thuTu: true, cap: 'vu', cau: '{v}', noi: ['đang giải quyết, chưa khởi tố', 'không khởi tố', 'đang điều tra', 'tạm đình chỉ điều tra', 'đình chỉ điều tra', 'đã có kết luận điều tra', 'đã chuyển Viện kiểm sát'], hoi: 'Vụ đang ở trạng thái nào?', phu: true, lay: function (i) { return VU.tt[L.vu[i]]; } },
    { id: 'hanTT', ten: 'Thời hạn', kieu: 'ds', gt: H31.HAN_GT, thuTu: true, cap: 'vu', cau: '{v}', noi: H31.HAN_NOI, hoi: 'Còn hạn hay quá hạn?', lay: function (i) { return VU.hanMuc[L.vu[i]]; } },
    /* --- văn bản tố tụng --- */
    { id: 'loaiVB', mien: 'VB', ten: 'Loại văn bản', kieu: 'ds', gt: DM.loaiVB, thuTu: true, cau: 'loại {v}', thuong: true, hoi: 'Loại văn bản gì?', hoiNgoai: 'Có văn bản loại gì?', lay: function (r) { return VB.loai[r]; } },
    { id: 'ngayVB', mien: 'VB', ten: 'Ngày ký', kieu: 'ngay', cau: 'ký {v}', hoi: 'Ký khi nào?', lay: function (r) { return VB.ngay[r]; } },
    { id: 'nguoiKy', mien: 'VB', ten: 'Người ký', kieu: 'ds', gt: DM.canBo, cau: 'do {v} ký', hoi: 'Ai ký?', lay: function (r) { return VB.ky[r]; } },
    { id: 'hieuLuc', mien: 'VB', ten: 'Hiệu lực', kieu: 'ds', gt: DM.hieuLuc, thuTu: true, cau: '{v}', noi: ['đang có hiệu lực', 'đã bị Viện kiểm sát hủy', 'đã bị Thủ trưởng hủy'], hoi: 'Còn hiệu lực không?', lay: function (r) { return VB.hl[r]; } },
    { id: 'soVB', mien: 'VB', ten: 'Số văn bản', kieu: 'chu', cau: 'số có {v}', lay: function (r) { return VB.so[r]; } },
    /* --- khiếu nại, tố cáo --- */
    { id: 'phanLoaiKN', mien: 'KN', ten: 'Phân loại', kieu: 'ds', gt: DM.phanLoaiKN, thuTu: true, cau: 'loại {v}', thuong: true, hoi: 'Khiếu nại hay tố cáo?', hoiNgoai: 'Có khiếu nại, tố cáo không?', lay: function (r) { return KN.phanLoai[r]; } },
    { id: 'trangThaiKN', mien: 'KN', ten: 'Trạng thái giải quyết', kieu: 'ds', gt: DM.trangThaiKN, thuTu: true, cau: '{v}', noi: ['mới tiếp nhận', 'đang xem xét', 'đang giải quyết', 'đã giải quyết', 'đã chuyển đơn'], hoi: 'Đã giải quyết chưa?', lay: function (r) { return KN.tt[r]; } },
    { id: 'hinhThucKN', mien: 'KN', ten: 'Hình thức gửi', kieu: 'ds', gt: DM.hinhThucKN, thuTu: true, cau: 'gửi {v}', thuong: true, hoi: 'Gửi bằng cách nào?', lay: function (r) { return KN.hinhThuc[r]; } },
    { id: 'ngayKN', mien: 'KN', ten: 'Ngày tiếp nhận đơn', kieu: 'ngay', cau: 'tiếp nhận {v}', hoi: 'Nhận đơn khi nào?', lay: function (r) { return KN.ngay[r]; } },
    /* --- truy nã --- */
    { id: 'loaiTN', mien: 'TN', ten: 'Loại truy nã', kieu: 'ds', gt: DM.loaiTN, thuTu: true, cau: 'loại {v}', thuong: true, hoi: 'Loại truy nã gì?', lay: function (r) { return TN.loai[r]; } },
    { id: 'trangThaiTN', mien: 'TN', ten: 'Kết quả truy nã', kieu: 'ds', gt: DM.trangThaiTN, thuTu: true, cau: '{v}', noi: ['chưa bắt được', 'đã bắt được', 'đã đình nã', 'đối tượng đã ra đầu thú'], hoi: 'Đã bắt được chưa?', lay: function (r) { return TN.tt[r]; } },
    { id: 'ngayTN', mien: 'TN', ten: 'Ngày ra quyết định truy nã', kieu: 'ngay', cau: 'ra {v}', hoi: 'Ra quyết định khi nào?', lay: function (r) { return TN.ngay[r]; } },
    /* --- truy tìm --- */
    { id: 'doiTuongTT', mien: 'TT', ten: 'Đối tượng truy tìm', kieu: 'ds', gt: DM.doiTuongTT, thuTu: true, cau: 'đối với {v}', thuong: true, hoi: 'Truy tìm ai, cái gì?', lay: function (r) { return TT.doiTuong[r]; } },
    { id: 'trangThaiTT', mien: 'TT', ten: 'Kết quả truy tìm', kieu: 'ds', gt: DM.trangThaiTT, thuTu: true, cau: '{v}', noi: ['đang truy tìm', 'đã tìm thấy', 'đã chấm dứt truy tìm'], hoi: 'Đã tìm thấy chưa?', lay: function (r) { return TT.tt[r]; } },
    /* --- tài khoản nghi vấn --- */
    { id: 'nganHang', mien: 'TK', ten: 'Ngân hàng', kieu: 'ds', gt: DM.nganHang, cau: 'mở tại {v}', hoi: 'Ngân hàng nào?', hoiNgoai: 'Có tài khoản ở ngân hàng nào?', lay: function (r) { return TK.nganHang[r]; } },
    { id: 'soTK', mien: 'TK', ten: 'Số tài khoản', kieu: 'chu', cau: 'số có {v}', lay: function (r) { return TK.so[r]; } }
  ];
  var TC_ID = {}, NHOM_VAI = {};
  TC.forEach(function (t, k) {
    TC_ID[t.id] = t; t.stt = k; t.mien = t.mien || 'L';
    t.khu = t.mien !== 'L' ? t.mien : (t.cap === 'vu' ? 'H' : 'N'); /* N = về con người, H = về hồ sơ */
    if (t.nhom) (NHOM_VAI[t.nhom] = NHOM_VAI[t.nhom] || []).push(t);
    var n = MIEN[t.mien].n, i;
    if (t.kieu === 'chu') { t.cot = new Array(n); for (i = 0; i < n; i++) t.cot[i] = khongDau(t.lay(i)); }
    else { t.cot = new Int32Array(n); for (i = 0; i < n; i++) t.cot[i] = t.lay(i); }
    if (t.kieu === 'cay') {
      t.con = t.cay.map(function () { return []; });
      t.cay.forEach(function (nd, x) { if (nd.cha >= 0) t.con[nd.cha].push(x); });
      t.bac = t.cay.map(function (nd) { var b = 0, c = nd.cha; while (c >= 0) { b++; c = t.cay[c].cha; } return b; });
    }
  });

  /* ---------- trạng thái ---------- */
  var S = { chuThe: 'doituong', dk: [], chuaHieu: [], trang: 1, hoiHet: false, moNut: {}, daChon: true, cot: {}, moiTrang: 20 };
  var P = null; /* hộp chọn đang mở */
  var MOI_TRANG = 20;
  function dkMoi(id) { return { id: id, chon: [], tu: null, den: null, chu: '', loaiTru: false }; }
  function dkCua(id) { for (var i = 0; i < S.dk.length; i++) if (S.dk[i].id === id) return S.dk[i]; return null; }
  function coGT(d) {
    var t = TC_ID[d.id];
    if (t.kieu === 'chu') return d.chu.trim() !== '';
    if (t.kieu === 'ngay') return d.tu != null || d.den != null;
    if (t.kieu === 'khoang') return d.chon.length > 0 || d.tu != null || d.den != null;
    return d.chon.length > 0;
  }
  /* chữ gọi hồ sơ theo ý "vụ việc hay vụ án" */
  function tuHoSo() {
    var d = dkCua('loaiHS');
    if (d && d.chon.length === 1) return d.chon[0] === 1 ? 'vụ án' : 'vụ việc';
    return 'vụ việc, vụ án';
  }
  function tenCT() { return S.chuThe === 'hoso' ? tuHoSo() : CT[S.chuThe].ten; }

  /* ---------- bộ máy lọc: một điều kiện → mặt nạ trên miền của nó ---------- */
  function khop(d) {
    var t = TC_ID[d.id], c = t.cot, n = MIEN[t.mien].n, r = new Uint8Array(n), i, k, co;
    if (t.kieu === 'ds') {
      co = new Uint8Array(t.gt.length); d.chon.forEach(function (v) { co[v] = 1; });
      for (i = 0; i < n; i++) r[i] = co[c[i]];
    } else if (t.kieu === 'cay') {
      co = new Uint8Array(t.cay.length);
      for (k = 0; k < t.cay.length; k++) { var nd = k; while (nd >= 0) { if (d.chon.indexOf(nd) >= 0) { co[k] = 1; break; } nd = t.cay[nd].cha; } }
      for (i = 0; i < n; i++) r[i] = co[c[i]];
    } else if (t.kieu === 'khoang') {
      if (d.chon.length) { co = new Uint8Array(BANG_TUOI.length); d.chon.forEach(function (v) { co[v] = 1; }); for (i = 0; i < n; i++) r[i] = co[nhomTuoi(c[i])]; }
      else { var a = d.tu == null ? -1 : d.tu, b = d.den == null ? 999 : d.den; for (i = 0; i < n; i++) r[i] = c[i] >= a && c[i] <= b ? 1 : 0; }
    } else if (t.kieu === 'ngay') {
      var tu = d.tu == null ? 0 : d.tu, den = d.den == null ? 99999 : d.den;
      for (i = 0; i < n; i++) r[i] = c[i] >= 0 && c[i] >= tu && c[i] <= den ? 1 : 0;
    } else {
      var q = khongDau(d.chu.trim());
      for (i = 0; i < n; i++) r[i] = c[i].indexOf(q) >= 0 ? 1 : 0;
    }
    if (d.loaiTru) for (i = 0; i < n; i++) r[i] = r[i] ? 0 : 1;
    if (d.id === 'thuDoan' && window.H31 && !H31.gomMay) for (i = 0; i < n; i++) if (VU.tdNguon[L.vu[i]] === 1) r[i] = 0;
    return r;
  }
  /* ---------- đường ống nhiều miền ----------
     1) Ý thuộc miền nào thì lọc trên miền đó.
     2) Bảng con (văn bản, khiếu nại…) có ý → chỉ giữ các vụ CÓ ít nhất một bản ghi con khớp
        (riêng truy nã gắn với từng đối tượng nên giữ theo lượt).
     3) Thứ đem ra tìm quyết định cách gom kết quả: theo người, theo vụ, theo cán bộ, theo đơn vị, hay theo bản ghi con. */
  function tinh(dks, quas) {
    var R = { ml: new Uint8Array(MIEN.L.trong), mien: {}, vuCo: {}, luotCo: null }, k, i, m;
    for (k = 0; k < dks.length; k++) {
      var mi = TC_ID[dks[k].id].mien, q = quas[k], dich;
      if (mi === 'L') dich = R.ml; else dich = R.mien[mi] || (R.mien[mi] = new Uint8Array(MIEN[mi].trong));
      for (i = 0; i < dich.length; i++) if (!q[i]) dich[i] = 0;
    }
    for (m in R.mien) {
      var M = MIEN[m], mk = R.mien[m];
      if (M.luot) { R.luotCo = new Uint8Array(N); for (i = 0; i < M.n; i++) if (mk[i]) R.luotCo[M.luot[i]] = 1; }
      else { R.vuCo[m] = new Uint8Array(SO_VU); for (i = 0; i < M.n; i++) if (mk[i]) R.vuCo[m][M.vu[i]] = 1; }
    }
    return R;
  }
  function luotCuoi(R, boMien) { /* các lượt còn lại sau khi áp ý của các bảng con; có thể bỏ qua một miền */
    var f = new Uint8Array(R.ml), i, m;
    for (m in R.vuCo) { if (m === boMien) continue; var c = R.vuCo[m]; for (i = 0; i < N; i++) if (f[i] && !c[L.vu[i]]) f[i] = 0; }
    if (R.luotCo && boMien !== 'TN') for (i = 0; i < N; i++) if (f[i] && !R.luotCo[i]) f[i] = 0;
    return f;
  }
  function khoaCua(ct) { /* gom lượt theo gì */
    if (ct === 'doituong') return function (i) { return L.ng[i]; };
    if (ct === 'canbo') return function (i) { return VU.cb[L.vu[i]]; };
    if (ct === 'donvi') return function (i) { return VU.dv[L.vu[i]]; };
    return function (i) { return L.vu[i]; };
  }
  function hangCon(R, ct) { /* các bản ghi con khớp, khi đang tìm chính bảng con đó */
    var m = CT[ct].mien, M = MIEN[m], f = luotCuoi(R, m), goc = R.mien[m] || M.trong, kq = [], i;
    if (M.luot) { for (i = 0; i < M.n; i++) if (goc[i] && f[M.luot[i]]) kq.push(i); return kq; }
    var vuOK = new Uint8Array(SO_VU); for (i = 0; i < N; i++) if (f[i]) vuOK[L.vu[i]] = 1;
    for (i = 0; i < M.n; i++) if (goc[i] && vuOK[M.vu[i]]) kq.push(i);
    return kq;
  }
  function demKQ(R, ct) {
    ct = ct || S.chuThe;
    if (CT[ct].mien !== 'L') return hangCon(R, ct).length;
    var f = luotCuoi(R, null), kh = khoaCua(ct), thay = {}, n = 0;
    for (var i = 0; i < N; i++) if (f[i]) { var u = kh(i); if (!thay[u]) { thay[u] = 1; n++; } }
    return n;
  }
  var KQ = { dk: [], qua: [], R: null };
  function tinhLai() { KQ.dk = S.dk.filter(coGT); KQ.qua = KQ.dk.map(khop); KQ.R = tinh(KQ.dk, KQ.qua); }
  /* đếm thử: nếu ý d được thay bằng "moi" (hoặc bỏ hẳn khi moi = null) thì còn bao nhiêu kết quả */
  function demThu(d, moi) {
    var dks = [], quas = [], daThay = false;
    KQ.dk.forEach(function (x, k) {
      if (x === d || x.id === d.id) { daThay = true; if (moi) { dks.push(moi); quas.push(khop(moi)); } }
      else { dks.push(x); quas.push(KQ.qua[k]); }
    });
    if (!daThay && moi) { dks.push(moi); quas.push(khop(moi)); }
    return demKQ(tinh(dks, quas));
  }
  function ban(d, sua) { var x = { id: d.id, chon: d.chon.slice(), tu: d.tu, den: d.den, chu: d.chu, loaiTru: false }; for (var k in sua) x[k] = sua[k]; return x; }

  /* ---------- chữ của một ý ---------- */
  function khoangTuoi(d) {
    if (!d.chon.length) return [d.tu, d.den];
    var ds = d.chon.slice().sort(function (a, b) { return a - b; });
    for (var i = 1; i < ds.length; i++) if (ds[i] !== ds[i - 1] + 1) return null;
    return [BANG_TUOI[ds[0]][0], BANG_TUOI[ds[ds.length - 1]][1]];
  }
  function chuGT(d) {
    var t = TC_ID[d.id], ds;
    if (t.kieu === 'chu') return '“' + d.chu.trim() + '”';
    if (t.kieu === 'ngay') return chuKhoangNgay(d.tu, d.den);
    if (t.kieu === 'khoang') {
      var k = khoangTuoi(d);
      if (k) return chuKhoangTuoi(k[0], k[1]);
      ds = d.chon.slice().sort(function (a, b) { return a - b; }).map(function (v) { return BANG_TUOI[v][2].toLowerCase(); });
    } else if (t.kieu === 'cay') ds = d.chon.map(function (v) { return t.cay[v].ten; });
    else if (t.id === 'toi') ds = d.chon.map(function (v) { var x = t.gt[v].split(' – '); return x[1] + ' (' + x[0] + ')'; });
    else if (t.id === 'canBo' || t.id === 'nguoiKy') ds = d.chon.map(function (v) { return t.gt[v].split(' – ')[0]; });
    else if (t.noi) ds = d.chon.map(function (v) { return t.noi[v]; });
    else ds = d.chon.map(function (v) { return t.gt[v]; });
    if (t.thuong) ds = ds.map(thuong);
    if (ds.length > 3) return ds.slice(0, 3).join(' hoặc ') + ' và ' + (ds.length - 3) + ' giá trị khác';
    return ds.join(' hoặc ');
  }
  function mauCau(d) { var t = TC_ID[d.id]; return d.loaiTru ? (t.cauTru || 'không ' + t.cau) : ((t.cauCT && t.cauCT[S.chuThe]) || t.cau); }
  function chuY(d) { return d.id === 'loaiHS' ? 'chỉ lấy ' + tuHoSo() : mauCau(d).replace('{v}', chuGT(d)); }

  /* ================= BỘ HIỂU CÂU ================= */
  var HN = 0, QN = 1, TH = 2;
  var TU_TINH = { 'ha noi': HN, 'hn': HN, 'quang ninh': QN, 'qn': QN, 'thanh hoa': TH, 'th': TH };
  /* Thứ đem ra tìm: nhận ở ĐẦU câu. [cụm từ, chiều, {ý kèm theo}, giữ lại chữ cho bước sau] */
  var TU_CT = [
    ['ai dang thu ly', 'canbo'], ['ai phu trach', 'canbo'], ['ai thu ly', 'canbo'], ['can bo dieu tra', 'canbo'], ['dieu tra vien', 'canbo'], ['can bo', 'canbo'], ['dtv', 'canbo'],
    ['don vi nao', 'donvi'], ['don vi', 'donvi'], ['co quan', 'donvi'], ['phong nao', 'donvi'],
    ['van ban to tung', 'vanban'], ['van ban', 'vanban'], ['quyet dinh truy na', 'truyna'], ['lenh truy na', 'truyna'], ['truy na', 'truyna'], ['truy tim', 'truytim'],
    ['khieu nai to cao', 'kntc'], ['don khieu nai', 'kntc', { phanLoaiKN: [0] }], ['don to cao', 'kntc', { phanLoaiKN: [1] }], ['khieu nai', 'kntc', { phanLoaiKN: [0] }], ['to cao', 'kntc', { phanLoaiKN: [1] }], ['kntc', 'kntc'], ['don thu', 'kntc'],
    ['so tai khoan', 'taikhoan'], ['tai khoan nghi van', 'taikhoan'], ['tai khoan', 'taikhoan'], ['stk', 'taikhoan'],
    ['vu an', 'hoso', { loaiHS: [1] }], ['vu viec', 'hoso', { loaiHS: [0] }], ['tin bao', 'hoso', { loaiHS: [0] }], ['ho so', 'hoso'], ['vu', 'hoso'],
    ['doi tuong', 'doituong'], ['bi can', 'doituong'], ['nghi pham', 'doituong'], ['nguoi', 'doituong'],
    ['quyet dinh', 'vanban', null, true], ['lenh', 'vanban', null, true], ['ban ket luan', 'vanban', null, true], ['ket luan dieu tra', 'vanban', null, true], ['bien ban', 'vanban', null, true]
  ];
  var DEM_DAU = { tim: 1, kiem: 1, cho: 1, toi: 1, xem: 1, liet: 1, ke: 1, danh: 1, sach: 1, cac: 1, nhung: 1, so: 1, tra: 1, cuu: 1, hay: 1, giup: 1, tat: 1, ca: 1, moi: 1 };
  /* [cụm từ, ý, giá trị, loại trừ, chỉ khi đang tìm chiều này, trừ khi đang tìm chiều này] */
  var CUM = [
    ['co y gay thuong tich|gay thuong tich|danh nhau gay thuong tich', 'toi', [1]],
    ['lam dung tin nhiem', 'toi', [6]], ['loi dung chuc vu', 'toi', [13]], ['su dung mang may tinh chiem doat', 'toi', [10]],
    ['mua ban ma tuy|buon ban ma tuy|buon ma tuy', 'toi', [9]], ['van chuyen ma tuy', 'toi', [8]], ['tang tru ma tuy', 'toi', [7]],
    ['giet nguoi', 'toi', [0]], ['cuop giat', 'toi', [3]], ['trom cap|trom', 'toi', [4]], ['lua dao', 'toi', [5]],
    ['gay roi trat tu|gay roi', 'toi', [11]], ['tham o', 'toi', [12]], ['ma tuy', 'toi', [7, 8, 9]], ['cuop', 'toi', [2]],
    ['tren khong gian mang|khong gian mang|qua mang|tren mang|online', 'thuDoan', [5]],
    ['gia danh', 'thuDoan', [4]], ['pha khoa|cat khoa|dot nhap', 'thuDoan', [2]],
    ['dem toi|nha vang nguoi|nha khong co nguoi', 'thuDoan', [1]], ['dung vu luc|de doa dung vu luc|vu luc', 'thuDoan', [0]],
    ['theo nhom|co to chuc|bang nhom|co phan cong', 'thuDoan', [9]], ['chung tu khong|ho so khong', 'thuDoan', [6]],
    ['vi dien tu|tai khoan trung gian', 'thuDoan', [10]], ['giau trong hang hoa|giau trong hang', 'thuDoan', [8]],
    ['tren phuong tien giao thong|tren xe khach|tren xe buyt', 'thuDoan', [3]],
    /* văn bản tố tụng – tên loại dài được xét trước các chữ ngắn hơn */
    ['quyet dinh khoi to vu an', 'loaiVB', [0]], ['quyet dinh khoi to bi can', 'loaiVB', [1]], ['quyet dinh khoi to', 'loaiVB', [0, 1]],
    ['quyet dinh phan cong dieu tra vien|quyet dinh phan cong', 'loaiVB', [2]], ['lenh bat bi can de tam giam|lenh bat tam giam|lenh bat', 'loaiVB', [3]],
    ['lenh kham xet', 'loaiVB', [4]], ['quyet dinh tam dinh chi dieu tra|quyet dinh tam dinh chi', 'loaiVB', [5]],
    ['ban ket luan dieu tra', 'loaiVB', [6]], ['ket luan dieu tra', 'loaiVB', [6], false, 'vanban'],
    ['quyet dinh gia han dieu tra|gia han dieu tra', 'loaiVB', [7]], ['bien ban ghi loi khai|bien ban lay loi khai', 'loaiVB', [8]],
    ['quyet dinh trung cau giam dinh|trung cau giam dinh', 'loaiVB', [9]],
    ['con hieu luc|dang co hieu luc', 'hieuLuc', [0]], ['vien kiem sat huy|vks huy', 'hieuLuc', [1]], ['thu truong huy', 'hieuLuc', [2]], ['bi huy|da huy|het hieu luc|khong co hieu luc', 'hieuLuc', [1, 2]],
    /* khiếu nại, tố cáo */
    ['khieu nai to cao', 'phanLoaiKN', [0, 1]], ['khieu nai', 'phanLoaiKN', [0]], ['to cao', 'phanLoaiKN', [1]],
    ['moi tiep nhan', 'trangThaiKN', [0], false, 'kntc'], ['dang xem xet', 'trangThaiKN', [1]], ['chua giai quyet', 'trangThaiKN', [0, 1, 2], false, 'kntc'],
    ['dang giai quyet', 'trangThaiKN', [2], false, 'kntc'], ['da giai quyet', 'trangThaiKN', [3], false, 'kntc'], ['chuyen don', 'trangThaiKN', [4]],
    ['qua duong buu chinh|qua buu dien', 'hinhThucKN', [1]], ['qua hom thu dien tu|qua email', 'hinhThucKN', [2]], ['qua duong day nong', 'hinhThucKN', [3]],
    /* truy nã, truy tìm */
    ['truy na dac biet nguy hiem|dac biet nguy hiem', 'loaiTN', [2]], ['truy na nguy hiem', 'loaiTN', [1]], ['truy na thuong', 'loaiTN', [0]],
    ['chua bat duoc|chua bat', 'trangThaiTN', [0]], ['da bat duoc|da bat', 'trangThaiTN', [1]], ['da dinh na', 'trangThaiTN', [2]], ['ra dau thu|dau thu', 'trangThaiTN', [3]],
    ['nguoi bo tron', 'doiTuongTT', [0], false, 'truytim'], ['nguoi mat tich|mat tich', 'doiTuongTT', [1]], ['tang vat', 'doiTuongTT', [2]], ['tu thi', 'doiTuongTT', [3]],
    ['dang truy tim', 'trangThaiTT', [0]], ['da tim thay|tim thay', 'trangThaiTT', [1]], ['cham dut truy tim', 'trangThaiTT', [2]],
    /* ngân hàng */
    ['vietcombank|vcb', 'nganHang', [0]], ['vietinbank', 'nganHang', [1]], ['bidv', 'nganHang', [2]], ['agribank', 'nganHang', [3]], ['techcombank|tcb', 'nganHang', [4]],
    ['mb bank|mbbank', 'nganHang', [5]], ['acb', 'nganHang', [6]], ['sacombank', 'nganHang', [7]], ['tpbank', 'nganHang', [8]], ['vpbank', 'nganHang', [9]],
    /* con người, trạng thái */
    ['tam giam', 'bpnc', [2]], ['tam giu', 'bpnc', [1]], ['cam di khoi noi cu tru', 'bpnc', [3]], ['bao linh', 'bpnc', [5]], ['tam hoan xuat canh', 'bpnc', [4]],
    ['dang bi truy na|bi truy na|truy na|dang bo tron', 'truyNa', [1], false, null, 'truyna'],
    ['tam dinh chi dieu tra|tam dinh chi', 'trangThai', [3]], ['dinh chi dieu tra', 'trangThai', [4]],
    ['da co ket luan dieu tra|da ket luan dieu tra|ket luan dieu tra', 'trangThai', [5], false, null, 'vanban'], ['chuyen vien kiem sat|chuyen vks', 'trangThai', [6]],
    ['khong khoi to', 'trangThai', [1]], ['chua khoi to|dang xac minh', 'trangThai', [0]], ['dang dieu tra', 'trangThai', [2]],
    ['nguoi nuoc ngoai|nuoc ngoai|ngoai quoc', 'quocTich', [0], true],
    ['quoc tich trung quoc|trung quoc', 'quocTich', [1]], ['quoc tich lao', 'quocTich', [2]], ['quoc tich han quoc|han quoc', 'quocTich', [3]],
    ['phu nu|nu gioi|dan ba|gioi tinh nu|nu', 'gioi', [1]], ['nam gioi|dan ong|gioi tinh nam', 'gioi', [0]]
  ];
  if (window.H31) CUM = CUM.concat(H31.cumThem(CUM));
  var CUM_PHANG = [];
  CUM.forEach(function (c) { c[0].split('|').forEach(function (w) { CUM_PHANG.push({ w: w, id: c[1], gt: c[2], tru: !!c[3], ct: c[4] || null, kct: c[5] || null }); }); });
  CUM_PHANG.sort(function (a, b) { return b.w.length - a.w.length; });
  var DAN_TOC_TU = { kinh: 0, tay: 1, thai: 2, muong: 3, nung: 4, hmong: 5, 'h mong': 5, dao: 6 };
  var NOI_TU = [];
  (function () {
    var tinh2 = {};
    DM.cayDB.forEach(function (n, k) { if (n.cha < 0) { tinh2[khongDau(n.ten)] = 1; NOI_TU.push({ w: khongDau(n.ten), nut: k, xa: false }); } });
    NOI_TU.push({ w: 'ho chi minh', nut: 10, xa: false }, { w: 'tp hcm', nut: 10, xa: false }, { w: 'hcm', nut: 10, xa: false }, { w: 'sai gon', nut: 10, xa: false });
    DM.cayDB.forEach(function (n, k) {
      if (n.cha < 0) return;
      var w = khongDau(n.ten).replace(/^(phuong|xa) /, '');
      NOI_TU.push({ w: w, nut: k, xa: true, trungTinh: !!tinh2[w] || w === 'sai gon' });
    });
    NOI_TU.sort(function (a, b) { return b.w.length - a.w.length; });
  })();
  var CB_TEN = DM.canBo.map(function (x) { return khongDau(x.split(' – ')[0]); });
  var BO_QUA = {};
  ('tim kiem cho toi xem danh sach liet ke cac nhung moi tat ca doi tuong nguoi bi can vu an viec ho so o tai do thu ly co la va voi ve pham toi danh hanh vi doan ' +
   'bang tu den trong ngay hien dang nay thuong tru khoi to xay ra tiep nhan khi luc thuc tinh thanh pho tp phuong xa dia ban nam tuoi thuoc duoc da cua hay hoac ' +
   'nao gi ai bao nhieu muon can ma so ten cu que song thoi gian don vi phong cuc cong duoi tren hon qua du chua het phuong thuc ap dung bien phap muc ' +
   'gioi quoc tich dan toc ke lai giup minh em anh chi a nhe roi thi sao the phu trach loai ky ban hanh thu lenh quyet dinh van tung ngan hang chu khoan ' +
   'nghi truong hop dieu tra vien dtv kntc stk mo gui nhan doi').split(' ').forEach(function (w) { BO_QUA[w] = 1; });

  function hieu(cau, macDinh) {
    var goc = String(cau || '').replace(/[“”"«»()]/g, ' ').split(/[\s,;]+/).map(function (w) { return w.replace(/[.?!:]+$/, ''); }).filter(Boolean);
    var tk = goc.map(khongDau), pos = [], t = ' ', i;
    tk.forEach(function (w) { pos.push(t.length); t += w + ' '; });
    var dung = tk.map(function () { return null; });
    var kq = { chuThe: macDinh || 'doituong', dk: [], chuaHieu: [], coChuThe: false };
    function lay(id) { for (var x = 0; x < kq.dk.length; x++) if (kq.dk[x].id === id) return kq.dk[x]; var d = dkMoi(id); kq.dk.push(d); return d; }
    function co(id) { for (var x = 0; x < kq.dk.length; x++) if (kq.dk[x].id === id) return true; return false; }
    function them(id, ds) { var d = lay(id); ds.forEach(function (v) { if (d.chon.indexOf(v) < 0) d.chon.push(v); }); return d; }
    function tokenTai(c) { for (var x = tk.length - 1; x >= 0; x--) if (pos[x] <= c) return x; return 0; }
    function tim(re, loai, fn) {
      var m; re.lastIndex = 0;
      while ((m = re.exec(t))) {
        var a = m.index + 1, b = m.index + m[0].length - 2, x0 = tokenTai(a), x1 = tokenTai(b), ban2 = false, x;
        for (x = x0; x <= x1; x++) if (dung[x]) ban2 = true;
        if (!ban2 && fn(m, x0, x1) !== false) for (x = x0; x <= x1; x++) dung[x] = loai;
        re.lastIndex = m.index + Math.max(1, m[0].length - 1);
      }
    }
    function truoc(x0, soTu) { return ' ' + tk.slice(Math.max(0, x0 - soTu), x0).join(' ') + ' '; }
    function sau(x1, soTu) { return ' ' + tk.slice(x1 + 1, x1 + 1 + soTu).join(' ') + ' '; }
    function danhDau(x0, soTu, re, loai) { for (var x = Math.max(0, x0 - soTu); x < x0; x++) if (!dung[x] && re.test(tk[x])) dung[x] = loai; }

    /* 0. Thứ đem ra tìm: cụm đứng đầu câu (bỏ qua "tìm", "cho tôi xem", "danh sách các"…) */
    var dau = 0; while (dau < tk.length && DEM_DAU[tk[dau]]) dau++;
    var conLai = ' ' + tk.slice(dau).join(' ') + ' ';
    for (i = 0; i < TU_CT.length; i++) {
      var c0 = TU_CT[i];
      if (conLai.indexOf(' ' + c0[0] + ' ') !== 0) continue;
      kq.chuThe = c0[1]; kq.coChuThe = true;
      if (c0[2]) for (var k0 in c0[2]) them(k0, c0[2][k0]);
      if (!c0[3]) for (var x9 = dau; x9 < dau + c0[0].split(' ').length; x9++) dung[x9] = 'ct';
      break;
    }
    var ct = kq.chuThe;

    /* chữ đệm hai tiếng: nhận cả cụm, để tiếng lẻ ("quán") không bị coi là chữ đệm */
    tim(/ (?:lien quan|co quan) /g, 'dem', function () {});

    /* 1. mã, số giấy tờ, số văn bản */
    tim(/ (dt-\d{3,}) /g, 'ma', function (m) { lay('maDT').chu = m[1].toUpperCase(); });
    tim(/ (hs-[a-z0-9]+(?:-\d+)*) /g, 'ma', function (m) { lay('maVu').chu = m[1].toUpperCase(); });
    tim(/ (\d{1,5}\/[a-z][a-z0-9\-]*(?:\/\d{4})?) /g, 'ma', function (m) { lay('soVB').chu = m[1].toUpperCase(); });
    tim(/ (\d{9,13}) /g, 'ma', function (m) { lay(ct === 'taikhoan' ? 'soTK' : 'cccd').chu = m[1]; });

    /* 2. thời gian. Không nói mốc: đang tìm văn bản → ngày ký; khiếu nại → ngày nhận đơn; truy nã → ngày ra quyết định;
          còn lại → ngày tiếp nhận. Mốc nào cũng hiện rõ trong câu nói lại. */
    function vaiNgay(x0) {
      var s = truoc(x0, 7), ds = [
        ['ngayKhoiTo', s.lastIndexOf(' khoi to ')], ['ngayXayRa', Math.max(s.lastIndexOf(' xay ra '), s.lastIndexOf(' gay an '), s.lastIndexOf(' pham toi '))],
        ['ngayTiepNhan', s.lastIndexOf(' tiep nhan ')], ['ngayVB', Math.max(s.lastIndexOf(' ky '), s.lastIndexOf(' ban hanh '))]], tot = null;
      ds.forEach(function (x) { if (x[1] >= 0 && (!tot || x[1] > tot[1])) tot = x; });
      if (tot) return tot[0] === 'ngayTiepNhan' && ct === 'kntc' ? 'ngayKN' : tot[0];
      return ct === 'vanban' ? 'ngayVB' : ct === 'kntc' ? 'ngayKN' : ct === 'truyna' ? 'ngayTN' : 'ngayTiepNhan';
    }
    function datNgay(x0, k) { var id = vaiNgay(x0); if (co(id)) return false; var d = lay(id); d.tu = k[0]; d.den = k[1]; }
    function hopLe(d, m, y) { return m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 2000 && y <= 2100; }
    var NG_RE = '(\\d{1,2})[\\/\\-.](\\d{1,2})[\\/\\-.](\\d{4})';
    tim(new RegExp(' (?:tu )?(?:ngay )?' + NG_RE + ' (?:den|toi|-) (?:het )?(?:ngay )?' + NG_RE + ' ', 'g'), 'ngay', function (m, x0) {
      if (!hopLe(+m[1], +m[2], +m[3]) || !hopLe(+m[4], +m[5], +m[6])) return false;
      return datNgay(x0, [D.soNgay(+m[1], +m[2], +m[3]), D.soNgay(+m[4], +m[5], +m[6])]);
    });
    tim(new RegExp(' (den|truoc|tu|sau)? ?(?:het )?(?:ngay )?' + NG_RE + ' ', 'g'), 'ngay', function (m, x0) {
      if (!hopLe(+m[2], +m[3], +m[4])) return false;
      var n = D.soNgay(+m[2], +m[3], +m[4]);
      return datNgay(x0, m[1] === 'den' || m[1] === 'truoc' ? [null, n] : [n, null]);
    });
    tim(/ 6 thang (dau|cuoi) nam(?: (\d{4})| nay)? /g, 'ngay', function (m, x0) {
      var y = m[2] ? +m[2] : NAM_NAY;
      return datNgay(x0, m[1] === 'dau' ? [D.soNgay(1, 1, y), D.soNgay(30, 6, y)] : [D.soNgay(1, 7, y), D.soNgay(31, 12, y)]);
    });
    tim(/ thang (\d{1,2})(?:\/| nam )(\d{4}) /g, 'ngay', function (m, x0) { if (+m[1] < 1 || +m[1] > 12) return false; return datNgay(x0, kThang(+m[1], +m[2])); });
    tim(/ quy (\d|iv|i{1,3})(?:\/| nam )(\d{4}) /g, 'ngay', function (m, x0) {
      var q = { i: 1, ii: 2, iii: 3, iv: 4 }[m[1]] || +m[1]; if (q < 1 || q > 4) return false; return datNgay(x0, kQuy(q, +m[2]));
    });
    tim(/ nam (\d{4}) /g, 'ngay', function (m, x0) { return datNgay(x0, kNam(+m[1])); });
    tim(/ nam nay /g, 'ngay', function (m, x0) { return datNgay(x0, kNam(NAM_NAY)); });
    tim(/ nam (?:ngoai|truoc) /g, 'ngay', function (m, x0) { return datNgay(x0, kNam(NAM_NAY - 1)); });
    tim(/ thang nay /g, 'ngay', function (m, x0) { return datNgay(x0, kThang(THANG_NAY, NAM_NAY)); });
    tim(/ thang truoc /g, 'ngay', function (m, x0) { return datNgay(x0, THANG_NAY === 1 ? kThang(12, NAM_NAY - 1) : kThang(THANG_NAY - 1, NAM_NAY)); });
    tim(/ quy nay /g, 'ngay', function (m, x0) { return datNgay(x0, kQuy(Math.ceil(THANG_NAY / 3), NAM_NAY)); });
    tim(/ thang (\d{1,2}) /g, 'ngay', function (m, x0) { if (+m[1] < 1 || +m[1] > 12) return false; return datNgay(x0, kThang(+m[1], NAM_NAY)); });

    if (window.H31) {
      tim(/ tuan nay /g, 'ngay', function (m, x0) { return datNgay(x0, H31.kTuan(0)); });
      tim(/ tuan (?:truoc|vua roi|vua qua|qua) /g, 'ngay', function (m, x0) { return datNgay(x0, H31.kTuan(1)); });
      tim(/ (\d{1,3}) ngay (?:qua|gan day|gan nhat|vua qua) /g, 'ngay', function (m, x0) { if (+m[1] < 1) return false; return datNgay(x0, H31.kNgayQua(+m[1])); });
      tim(/ quy truoc /g, 'ngay', function (m, x0) { var q = Math.ceil(THANG_NAY / 3) - 1; return datNgay(x0, q < 1 ? kQuy(4, NAM_NAY - 1) : kQuy(q, NAM_NAY)); });
    }
    /* 3. tuổi */
    var KHI = /(?: khi| luc) (?:pham toi|gay an|thuc hien hanh vi|thuc hien|xay ra) /;
    function datTuoi(x0, x1, a, b) {
      var hv = KHI.test(sau(x1, 5)) || KHI.test(truoc(x0, 5));
      var id = hv ? 'tuoiHV' : 'tuoi'; if (co(id)) return false;
      var d = lay(id); d.tu = a; d.den = b;
      if (hv) for (var x = Math.max(0, x0 - 5); x <= Math.min(tk.length - 1, x1 + 5); x++) if (!dung[x] && /^(khi|luc|pham|toi|gay|an|thuc|hien|hanh|vi)$/.test(tk[x])) dung[x] = 'tuoi';
    }
    tim(/ (?:tu )?(\d{1,2}) ?(?:-|den|toi) ?(\d{1,2}) tuoi /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, Math.min(+m[1], +m[2]), Math.max(+m[1], +m[2])); });
    tim(/ (?:duoi|chua du|chua den) (\d{1,2}) tuoi /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, null, +m[1] - 1); });
    tim(/ (?:tren|hon|qua) (\d{1,2}) tuoi /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, +m[1] + 1, null); });
    tim(/ (?:tu )?(?:du )?(\d{1,2}) tuoi tro len /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, +m[1], null); });
    tim(/ tu (?:du )?(\d{1,2}) tuoi /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, +m[1], null); });
    tim(/ (\d{1,2}) tuoi /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, +m[1], +m[1]); });
    tim(/ (?:chua thanh nien|vi thanh nien|chua du tuoi thanh nien) /g, 'tuoi', function (m, x0, x1) { return datTuoi(x0, x1, null, 17); });

    /* 4. đơn vị */
    tim(/ (pc0[134])( ha noi| hn| quang ninh| qn| thanh hoa| th)? /g, 'donVi', function (m) {
      var d = lay('donVi'), ten = m[1].toUpperCase();
      DM.cayDV.forEach(function (n, k) {
        if (n.ma.indexOf(ten + '-') !== 0) return;
        if (m[2] && TU_TINH[m[2].trim()] !== { HN: 0, QN: 1, TH: 2 }[n.ma.split('-')[1]]) return;
        if (d.chon.indexOf(k) < 0) d.chon.push(k);
      });
    });
    tim(/ (c0[134]) /g, 'donVi', function (m) { var d = lay('donVi'); DM.cayDV.forEach(function (n, k) { if (n.ma === m[1].toUpperCase() && d.chon.indexOf(k) < 0) d.chon.push(k); }); });
    tim(/ (?:cong an|ca) (?:phuong|xa) (dong da|hoan kiem|cau giay|thanh tri) /g, 'donVi', function (m) {
      var d = lay('donVi'); DM.cayDV.forEach(function (n, k) { if (n.ma.indexOf('CAX-') === 0 && khongDau(n.ten).indexOf(m[1]) >= 0 && d.chon.indexOf(k) < 0) d.chon.push(k); });
    });

    /* 5. mức độ nghiêm trọng, số điều, dân tộc */
    tim(/ (dac biet nghiem trong|rat nghiem trong|it nghiem trong|nghiem trong)( tro len)? /g, 'mucDo', function (m) {
      var v = { 'it nghiem trong': 0, 'nghiem trong': 1, 'rat nghiem trong': 2, 'dac biet nghiem trong': 3 }[m[1]], ds = [];
      for (var x = v; x <= (m[2] ? 3 : v); x++) ds.push(x);
      them('mucDo', ds);
    });
    tim(/ dieu (\d{3}) /g, 'toi', function (m) {
      var v = -1; DM.toi.forEach(function (ten, k) { if (ten.indexOf('Điều ' + m[1] + ' ') === 0) v = k; });
      if (v < 0) return false; them('toi', [v]);
    });
    tim(/ dan toc (kinh|tay|thai|muong|nung|hmong|h mong|dao) /g, 'danToc', function (m) { them('danToc', [DAN_TOC_TU[m[1]]]); });

    /* 6. các cụm từ trong từ điển. "bị can nam", "đối tượng nam": chữ "nam" đứng ngay sau là giới tính */
    tim(/(?<= (?:bi can|doi tuong|nghi pham|nguoi)) nam /g, 'gioi', function () { them('gioi', [0]); });
    CUM_PHANG.forEach(function (c) {
      if ((c.ct && c.ct !== ct) || (c.kct && c.kct === ct)) return;
      tim(new RegExp(' ' + c.w + ' ', 'g'), c.id, function () { var d = them(c.id, c.gt); if (c.tru) d.loaiTru = true; if (c.id === 'thuDoan') (kq.cachGhi = kq.cachGhi || []).push(c.w); });
    });
    /* 7. "vụ án", "vụ việc" đứng giữa câu là một ý: chỉ lấy hồ sơ đã khởi tố / chưa khởi tố */
    tim(/ vu an /g, 'loaiHS', function () { if (co('loaiHS')) return; them('loaiHS', [1]); });
    tim(/ (?:vu viec|tin bao) /g, 'loaiHS', function () { if (co('loaiHS')) return; them('loaiHS', [0]); });

    /* 8. địa bàn: nơi thường trú hay nơi xảy ra? */
    var vaiNoi = {};
    NOI_TU.forEach(function (c) {
      tim(new RegExp(' ' + c.w + ' ', 'g'), 'noi', function (m, x0) {
        var s3 = truoc(x0, 4), coTienTo = /^(phuong|xa)$/.test(tk[x0 - 1] || '');
        if (c.xa && c.trungTinh && !coTienTo) return false;
        var id;
        if (/ (thuong tru|cu tru|que|ho khau|song) /.test(s3)) id = 'thuongTru';
        else if (/ (xay ra|dia ban|gay an|hien truong) /.test(s3)) id = 'diaDiem';
        else {
          var x = x0 - 1; while (x >= 0 && !dung[x] && BO_QUA[tk[x]]) x--;
          if (x >= 0 && dung[x] === 'noi') id = vaiNoi[x];
          else if (x >= 0 && x >= x0 - 3 && (dung[x] === 'toi' || dung[x] === 'thuDoan' || dung[x] === 'loaiHS')) id = 'diaDiem';
          else id = ct === 'doituong' ? 'thuongTru' : 'diaDiem'; /* đang tìm người → nơi thường trú; tìm thứ khác → nơi xảy ra */
        }
        them(id, [c.nut]);
        for (var y = x0; y < x0 + c.w.split(' ').length; y++) vaiNoi[y] = id;
        danhDau(x0, 3, /^(phuong|xa|tinh|tp|o|tai)$/, 'dem');
      });
    });

    /* 9. tên người: sau "tên" là tên đối tượng; sau "cán bộ", "điều tra viên" (không ở đầu câu) là tên cán bộ */
    function gomTen(j) {
      var chu = [], ds = [];
      if (tk[j] === 'la') j++;
      if (tk[j] === 'dang' && j + 1 < tk.length && !dung[j] && !dung[j + 1] && /^[a-z]+$/.test(tk[j + 1]) &&
          !/^(thu|ly|bi|dieu|xu|giai|xac|o|tai|la|co|tam|cho|truy|bo)$/.test(tk[j + 1])) { chu.push(goc[j]); ds.push(j); j++; }
      while (j < tk.length && chu.length < 4 && !dung[j] && /^[a-z]+$/.test(tk[j]) && !/^(tuoi|o|tai|do|ve|bi|dang|thuong|khoi|xay|tu|que|va|co|hien|nam|nu|thu|ly|phu|trach|ky|nao)$/.test(tk[j])) { chu.push(goc[j]); ds.push(j); j++; }
      return { chu: chu, ds: ds };
    }
    for (i = 0; i < tk.length; i++) {
      if (dung[i]) continue;
      var g = null, laCB = false;
      if (tk[i] === 'ten') g = gomTen(i + 1);
      else if (tk[i] === 'dtv' || (tk[i] === 'bo' && tk[i - 1] === 'can') || (tk[i] === 'vien' && tk[i - 1] === 'tra')) { g = gomTen(i + 1); laCB = true; }
      if (!g || !g.chu.length) continue;
      if (laCB || ct === 'canbo') {
        var q9 = khongDau(g.chu.join(' ')), trung = [];
        CB_TEN.forEach(function (x, k) { if (x.indexOf(q9) >= 0) trung.push(k); });
        if (!trung.length) continue;
        them('canBo', trung);
      } else lay('hoTen').chu = g.chu.join(' ');
      g.ds.forEach(function (x) { dung[x] = 'ten'; }); dung[i] = 'ten';
    }

    for (i = 0; i < tk.length; i++) if (!dung[i] && !BO_QUA[tk[i]] && /[a-z0-9]/.test(tk[i])) kq.chuaHieu.push(goc[i]);
    kq.dk.sort(function (a, b) { return TC_ID[a.id].stt - TC_ID[b.id].stt; });
    return kq;
  }

  /* ================= VẼ ================= */
  function manhY(d) {
    var p = mauCau(d).split('{v}');
    return '<span class="nl-y" data-y="' + d.id + '">' + esc(p[0]) + '<button class="nl-gt" type="button" data-sua="' + d.id + '">' + esc(chuGT(d)) + '</button><button class="v32-x" type="button" data-bo="' + d.id + '" title="Bỏ điều kiện này" aria-label="Bỏ điều kiện này">×</button>' + esc(p[1] || '') + '</span>';
  }
  /* Câu nói lại: Tìm <thứ đem ra tìm> <ý của chính nó>, <nối sang hồ sơ> <ý của hồ sơ>, có đối tượng <ý về người>, có <bảng con> <ý> */
  function veCau() {
    var ct = S.chuThe, rieng = ct === 'doituong' ? 'N' : ct === 'hoso' ? 'H' : (CT[ct].mien !== 'L' ? CT[ct].mien : null);
    var nhom = {}, coY = false;
    S.dk.slice().sort(function (a, b) { return TC_ID[a.id].stt - TC_ID[b.id].stt; }).forEach(function (d) {
      if (!coGT(d)) return;
      coY = true;
      if (d.id === 'loaiHS') return;
      var k = TC_ID[d.id].khu; (nhom[k] = nhom[k] || []).push(manhY(d));
    });
    var hs = '<button class="nl-gt" type="button" data-sua="loaiHS">' + tuHoSo() + '</button>', coLoai = !!(dkCua('loaiHS') && coGT(dkCua('loaiHS')));
    var doan = [], dau = 'Tìm <button class="nl-gt" type="button" data-chuthe="1">' + tenCT() + '</button>';
    if (rieng && nhom[rieng]) doan.push(nhom[rieng].join(', '));
    if (rieng !== 'H') {
      var H = nhom.H ? nhom.H.join(', ') : '';
      if (ct === 'canbo' || ct === 'donvi') doan.push('thụ lý ' + hs + (H ? ' ' + H : ''));
      else if (ct === 'doituong') { if (coLoai) doan.push('trong ' + hs + (H ? ' ' + H : '')); else if (H) doan.push(H); }
      else if (H || coLoai) doan.push((ct === 'truyna' ? 'trong ' : 'thuộc ') + hs + (H ? ' ' + H : ''));
    }
    if (rieng !== 'N' && nhom.N) doan.push((ct === 'truyna' ? 'đối với đối tượng ' : 'có đối tượng ') + nhom.N.join(', '));
    ['VB', 'KN', 'TN', 'TT', 'TK'].forEach(function (m) { if (m !== rieng && nhom[m]) doan.push('có ' + MIEN[m].ten + ' ' + nhom[m].join(', ')); });
    $('#dc_boxCau').innerHTML = dau + (doan.length ? ' ' + doan.join(', ') + '.' : ' <span class="nl-nho">– chưa có điều kiện, đang lấy tất cả. Bấm “Thêm điều kiện” để thu hẹp.</span>');
    var ch = $('#dc_boxChuaHieu');
    ch.hidden = !S.chuaHieu.length;
    if (S.chuaHieu.length) ch.innerHTML = 'Chưa hiểu ' + (S.chuaHieu.length > 1 ? 'các chữ' : 'chữ') + ': ' +
      S.chuaHieu.map(function (w) { return '<b>' + esc(w) + '</b>'; }).join(', ') + '. Phần còn lại vẫn được dùng để tìm; bấm một câu hỏi bên dưới để nói rõ hơn.';
    if (window.H31) H31.sauCau(S, dkCua('thuDoan'));
  }
  /* B-417 v3.2 · Hàng "Điều kiện": thay cho ô gõ câu và hàng "Nói rõ thêm".
     Nhóm của chính thứ đang tìm đứng đầu ("Thông tin …"), rồi "liên quan đến" các nhóm còn lại.
     Mọi nhóm nối với nhau qua mã vụ việc/vụ án xuyên suốt (D-32), nên tìm vụ án theo đối tượng, theo cán bộ,
     theo đơn vị, theo văn bản… đều là chọn điều kiện ở nhóm tương ứng. */
  var NHOM_LQ = [
    { k: 'doituong', ten: 'Đối tượng', ic: 'user', ds: ['hoTen', 'cccd', 'maDT', 'gioi', 'tuoi', 'tuoiHV', 'danToc', 'quocTich', 'thuongTru', 'bpnc', 'truyNa'] },
    { k: 'hoso', ten: 'Vụ việc, vụ án', ic: 'clipboard', ds: ['loaiHS', 'maVu', 'toi', 'mucDo', 'thuDoan', 'diaDiem', 'trangThai', 'hanTT'] },
    { k: 'thoigian', ten: 'Thời gian', ic: 'calendar', ds: ['ngayTiepNhan', 'ngayXayRa', 'ngayKhoiTo'] },
    { k: 'canbo', ten: 'Cán bộ', ic: 'users', ds: ['canBo'] },
    { k: 'donvi', ten: 'Đơn vị', ic: 'building', ds: ['donVi'] },
    { k: 'vanban', ten: 'Văn bản tố tụng', ic: 'file', ds: ['loaiVB', 'ngayVB', 'nguoiKy', 'hieuLuc', 'soVB'] },
    { k: 'kntc', ten: 'Khiếu nại, tố cáo', ic: 'send', ds: ['phanLoaiKN', 'trangThaiKN', 'hinhThucKN', 'ngayKN'] },
    { k: 'truyna', ten: 'Truy nã', ic: 'scan', ds: ['loaiTN', 'trangThaiTN', 'ngayTN'] },
    { k: 'truytim', ten: 'Truy tìm', ic: 'search', ds: ['doiTuongTT', 'trangThaiTT'] },
    { k: 'taikhoan', ten: 'Tài khoản nghi vấn', ic: 'book', ds: ['nganHang', 'soTK'] }
  ];
  function daDat(id) { var d = dkCua(id); return !!(d && coGT(d)); }
  function thuocTinh(id) { return (TC_ID[id].kieu === 'chu' ? 'data-hoi-chu' : 'data-hoi') + '="' + id + '"'; }
  function nutNhom(g, rieng) {
    var ds = g.ds.filter(function (id) { return !(id === 'loaiHS' && S.chuThe === 'hoso'); });
    var n = ds.filter(daDat).length, ten = rieng ? 'Thông tin ' + tenCT() : g.ten;
    var nhan = ic(g.ic) + '<span>' + esc(ten) + '</span>' + (n ? '<span class="badge" title="Số điều kiện đang đặt">' + n + '</span>' : '');
    var cls = 'v32-b' + (rieng ? ' v32-b--rieng' : '') + (n ? ' is-on' : '');
    if (ds.length === 1) return '<button class="' + cls + '" type="button" ' + thuocTinh(ds[0]) + ' title="' + esc(TC_ID[ds[0]].ten) + '">' + nhan + '</button>';
    return '<div class="dd v32-dd"><button class="' + cls + '" type="button" data-lq="' + g.k + '" aria-haspopup="true">' + nhan +
      '<span class="v32-b__mui">' + ic('chev-down', 'ic--12') + '</span></button><div class="dd__panel"><div class="dd__grp">' + esc(ten) + '</div>' +
      ds.map(function (id) {
        var co = daDat(id);
        return '<button class="dd__it' + (co ? ' is-on' : '') + '" type="button" ' + thuocTinh(id) + '><span class="v32-tich">' + (co ? ic('check', 'ic--12') : '') + '</span>' +
          esc(TC_ID[id].ten) + (co ? '<small>' + esc(chuGT(dkCua(id))) + '</small>' : '') + '</button>';
      }).join('') + '</div></div>';
  }
  function veHoi() {
    var ct = S.chuThe, mienL = CT[ct].mien === 'L', dau = [], sau = [];
    NHOM_LQ.forEach(function (g) {
      if (g.k === ct) dau.unshift(nutNhom(g, true));
      else if (g.k === 'thoigian' && mienL) dau.push(nutNhom(g, false));
      else sau.push(nutNhom(g, false));
    });
    var el = $('#boxLQ'); if (el) el.innerHTML = dau.join('') + sau.join('');
  }

  /* ---------- kết quả ---------- */
  var COT = {
    tuoi: function (i) { return D.tuoiNay[L.ng[i]] + ' tuổi'; },
    tuoiHV: function (i) { return L.tuoiHV[i] + ' tuổi'; },
    gioi: function (i) { return DM.gioi[NG.gioi[L.ng[i]]]; },
    danToc: function (i) { return DM.danToc[NG.danToc[L.ng[i]]]; },
    quocTich: function (i) { return DM.quocTich[NG.quocTich[L.ng[i]]]; },
    thuongTru: function (i) { var n = DM.cayDB[NG.tt[L.ng[i]]]; return n.ten + ', ' + DM.cayDB[n.cha].ten; },
    ngayXayRa: function (i) { return D.chuNgay(VU.xayRa[L.vu[i]]); },
    ngayTiepNhan: function (i) { return D.chuNgay(VU.tiepNhan[L.vu[i]]); },
    ngayKhoiTo: function (i) { return D.chuNgay(VU.khoiTo[L.vu[i]]) || '—'; },
    diaDiem: function (i) { var n = DM.cayDB[VU.dd[L.vu[i]]]; return n.ten + ', ' + DM.cayDB[n.cha].ten; },
    toi: function (i) { return DM.toi[VU.toi[L.vu[i]]]; },
    mucDo: function (i) { return DM.mucDo[L.md[i]]; },
    thuDoan: function (i) { return DM.thuDoan[VU.td[L.vu[i]]] + (window.H31 ? H31.duoiTD(L.vu[i]) : ''); },
    hanTT: function (i) { return window.H31 ? H31.chuHan(L.vu[i]) : ''; },
    donVi: function (i) { return DM.cayDV[VU.dv[L.vu[i]]].ten; },
    canBo: function (i) { return DM.canBo[VU.cb[L.vu[i]]].split(' – ')[0]; },
    trangThai: function (i) { return DM.trangThai[VU.tt[L.vu[i]]]; },
    bpnc: function (i) { return DM.bpnc[L.bpnc[i]]; },
    truyNa: function (i) { return DM.truyNa[L.truyNa[i]]; }
  };
  function tenCB(c) { return DM.canBo[c].split(' – ')[0]; }
  function toiVu(v) { return DM.toi[VU.toi[v]]; }
  function bienThien(d) {
    var t = TC_ID[d.id];
    if (t.kieu === 'ngay' || t.kieu === 'khoang') return true;
    if (t.kieu === 'chu') return false;
    if (d.loaiTru || d.chon.length > 1) return true;
    return t.kieu === 'cay' && t.con[d.chon[0]].length > 0;
  }
  function cotDong(vu) {
    var ds = [];
    KQ.dk.forEach(function (d) { var t = TC_ID[d.id]; if (t.mien === 'L' && COT[d.id] && bienThien(d) && ds.indexOf(d.id) < 0 && (!vu || t.cap === 'vu')) ds.push(d.id); });
    (vu ? ['ngayTiepNhan', 'toi', 'donVi', 'trangThai'] : ['tuoi', 'thuongTru', 'toi', 'donVi']).forEach(function (id) { if (ds.indexOf(id) < 0) ds.push(id); });
    if (window.H31) return H31.cotDong(ds, vu, KQ.dk, S.chuThe);
    return ds.slice(0, 4);
  }
  /* B-417 v3.2 · Danh mục cột của từng chiều – như LOAI[..].cot của Tra cứu tổng hợp v7.0.
     n = nhóm trong hộp Chọn cột: C thông tin chính · N về đối tượng · H về vụ việc, vụ án · S số liệu.
     Cột đầu là cột khóa: luôn hiện, đứng yên khi cuộn ngang, bấm để xem nhanh. */
  function cc(k, lb, n, f, kieu) { return { k: k, lb: lb, n: n, f: f, kieu: kieu || '' }; }
  function chuDB(x) { var nd = DM.cayDB[x]; return nd.ten + (nd.cha >= 0 ? ', ' + DM.cayDB[nd.cha].ten : ''); }
  var SO_VB_VU = new Int32Array(SO_VU);
  (function () { for (var r = 0; r < VB.vu.length; r++) if (MIEN.VB.trong[r]) SO_VB_VU[VB.vu[r]]++; })();
  function cotVu(vu, bo) {
    var ds = [
      cc('maVu', 'Mã vụ việc/vụ án', 'H', function (x) { return VU.ma[vu(x)]; }),
      cc('tenVu', 'Tên vụ việc/vụ án', 'H', function (x) { return VU.ten[vu(x)]; }, 'wrap'),
      cc('ngayTiepNhan', 'Ngày tiếp nhận', 'H', function (x) { return D.chuNgay(VU.tiepNhan[vu(x)]); }),
      cc('ngayXayRa', 'Ngày xảy ra', 'H', function (x) { return D.chuNgay(VU.xayRa[vu(x)]); }),
      cc('ngayKhoiTo', 'Ngày khởi tố', 'H', function (x) { return D.chuNgay(VU.khoiTo[vu(x)]) || '—'; }),
      cc('diaDiem', 'Địa điểm xảy ra', 'H', function (x) { return chuDB(VU.dd[vu(x)]); }, 'wrap'),
      cc('toi', 'Tội danh (điều)', 'H', function (x) { return toiVu(vu(x)); }, 'wrap'),
      cc('thuDoan', 'Phương thức, thủ đoạn', 'H', function (x) { var v = vu(x); return DM.thuDoan[VU.td[v]] + (window.H31 ? H31.duoiTD(v) : ''); }, 'td'),
      cc('donVi', 'Đơn vị thụ lý', 'H', function (x) { return DM.cayDV[VU.dv[vu(x)]].ten; }, 'wrap'),
      cc('canBo', 'Cán bộ thụ lý', 'H', function (x) { return tenCB(VU.cb[vu(x)]); }),
      cc('trangThai', 'Trạng thái', 'H', function (x) { return DM.trangThai[VU.tt[vu(x)]]; }, 'wrap'),
      cc('hanTT', 'Thời hạn', 'H', function (x) { return window.H31 ? H31.chuHan(vu(x)) : ''; }, 'han')
    ];
    return bo ? ds.filter(function (c) { return bo.indexOf(c.k) < 0; }) : ds;
  }
  function cotNguoi(ng, lu) {
    return [
      cc('maDT', 'Mã đối tượng', 'N', function (x) { return NG.ma[ng(x)]; }),
      cc('cccd', 'Số CCCD', 'N', function (x) { return NG.cccd[ng(x)] || '—'; }),
      cc('ngaySinh', 'Ngày sinh', 'N', function (x) { return window.H31 ? H31.chuNgayDu(NG.sinh[ng(x)]) : ''; }),
      cc('tuoi', 'Độ tuổi hiện tại', 'N', function (x) { return D.tuoiNay[ng(x)] + ' tuổi'; }),
      cc('tuoiHV', 'Tuổi khi thực hiện hành vi', 'N', function (x) { return L.tuoiHV[lu(x)] + ' tuổi'; }),
      cc('gioi', 'Giới tính', 'N', function (x) { return DM.gioi[NG.gioi[ng(x)]]; }),
      cc('danToc', 'Dân tộc', 'N', function (x) { return DM.danToc[NG.danToc[ng(x)]]; }),
      cc('quocTich', 'Quốc tịch', 'N', function (x) { return DM.quocTich[NG.quocTich[ng(x)]]; }),
      cc('thuongTru', 'Nơi thường trú', 'N', function (x) { return chuDB(NG.tt[ng(x)]); }, 'wrap'),
      cc('bpnc', 'Biện pháp ngăn chặn hiện tại', 'N', function (x) { return DM.bpnc[L.bpnc[lu(x)]]; }, 'wrap'),
      cc('truyNa', 'Trạng thái truy nã', 'N', function (x) { return DM.truyNa[L.truyNa[lu(x)]]; })
    ];
  }
  function demHan(g, m) { var n = 0; for (var v in g.vu) if (VU.hanMuc[v] === m) n++; return n; }
  function danhMucCot(ct) {
    var hs = tuHoSo(), mien = CT[ct].mien, vuCon = function (r) { return MIEN[mien].vu[r]; };
    function goiG(g) { return g.u; }
    if (ct === 'doituong') return [cc('hoTen', 'Họ và tên', 'N', function (g) { return NG.ten[g.u]; }, 'link')]
      .concat(cotNguoi(goiG, function (g) { return g.i; }))
      .concat([cc('maVu', 'Mã vụ việc/vụ án', 'H', function (g) { return VU.ma[L.vu[g.i]] + (g.n > 1 ? ' ⟨+' + (g.n - 1) + ' vụ⟩' : ''); }),
        cc('mucDo', 'Mức độ nghiêm trọng', 'H', function (g) { return DM.mucDo[L.md[g.i]]; }, 'wrap')])
      .concat(cotVu(function (g) { return L.vu[g.i]; }, ['maVu']));
    if (ct === 'hoso') return [cc('maVu', 'Mã ' + hs, 'C', function (g) { return VU.ma[g.u]; }, 'link'),
      cc('tenVu', 'Tên ' + hs, 'C', function (g) { return VU.ten[g.u]; }, 'main')]
      .concat(cotVu(goiG, ['maVu', 'tenVu']).map(function (c) { c.n = 'C'; return c; }))
      .concat([cc('soDT', 'Đối tượng khớp', 'S', function (g) { return g.n + ' / ' + VU.soDT[g.u]; }),
        cc('soVBVu', 'Số văn bản tố tụng', 'S', function (g) { return so(SO_VB_VU[g.u]); })]);
    if (ct === 'canbo') return [cc('canBo', 'Cán bộ', 'C', function (g) { return tenCB(g.u); }, 'link'),
      cc('dvCB', 'Đơn vị', 'C', function (g) { return DM.cayDV[DM.canBoDV[g.u]].day; }, 'wrap'),
      cc('soVu', 'Số ' + hs + ' khớp đang thụ lý', 'S', function (g) { return so(g.sv); }),
      cc('soDT', 'Số đối tượng trong các vụ đó', 'S', function (g) { return so(g.sn); }),
      cc('sapHan', 'Trong đó sắp đến hạn', 'S', function (g) { return so(demHan(g, 0)); }),
      cc('quaHan', 'Trong đó quá hạn', 'S', function (g) { return so(demHan(g, 1)); })];
    if (ct === 'donvi') return [cc('donVi', 'Đơn vị', 'C', function (g) { return DM.cayDV[g.u].day; }, 'link'),
      cc('soVu', 'Số ' + hs + ' khớp đang thụ lý', 'S', function (g) { return so(g.sv); }),
      cc('soCB', 'Số cán bộ thụ lý', 'S', function (g) { return so(g.sc); }),
      cc('soDT', 'Số đối tượng trong các vụ đó', 'S', function (g) { return so(g.sn); }),
      cc('sapHan', 'Trong đó sắp đến hạn', 'S', function (g) { return so(demHan(g, 0)); }),
      cc('quaHan', 'Trong đó quá hạn', 'S', function (g) { return so(demHan(g, 1)); })];
    if (ct === 'vanban') return [cc('soVB', 'Số văn bản', 'C', function (r) { return VB.so[r]; }, 'link'),
      cc('loaiVB', 'Loại văn bản', 'C', function (r) { return DM.loaiVB[VB.loai[r]]; }, 'wrap'),
      cc('ngayVB', 'Ngày ký', 'C', function (r) { return D.chuNgay(VB.ngay[r]); }),
      cc('nguoiKy', 'Người ký', 'C', function (r) { return tenCB(VB.ky[r]); }),
      cc('hieuLuc', 'Hiệu lực', 'C', function (r) { return DM.hieuLuc[VB.hl[r]]; }, 'wrap'),
      cc('dtVB', 'Đối tượng liên quan', 'N', function (r) { return VB.luot[r] >= 0 ? NG.ten[L.ng[VB.luot[r]]] : '—'; })].concat(cotVu(vuCon));
    if (ct === 'kntc') return [cc('maKN', 'Mã đơn', 'C', function (r) { return KN.ma[r]; }, 'link'),
      cc('phanLoaiKN', 'Phân loại', 'C', function (r) { return DM.phanLoaiKN[KN.phanLoai[r]]; }),
      cc('hinhThucKN', 'Hình thức gửi', 'C', function (r) { return DM.hinhThucKN[KN.hinhThuc[r]]; }, 'wrap'),
      cc('ngayKN', 'Ngày tiếp nhận đơn', 'C', function (r) { return D.chuNgay(KN.ngay[r]); }),
      cc('trangThaiKN', 'Trạng thái giải quyết', 'C', function (r) { return DM.trangThaiKN[KN.tt[r]]; }, 'wrap')].concat(cotVu(vuCon));
    if (ct === 'truyna') return [cc('soTN', 'Số quyết định', 'C', function (r) { return TN.so[r]; }, 'link'),
      cc('hoTen', 'Họ tên đối tượng', 'N', function (r) { return NG.ten[L.ng[TN.luot[r]]]; }),
      cc('loaiTN', 'Loại truy nã', 'C', function (r) { return DM.loaiTN[TN.loai[r]]; }, 'wrap'),
      cc('ngayTN', 'Ngày ra quyết định', 'C', function (r) { return D.chuNgay(TN.ngay[r]); }),
      cc('trangThaiTN', 'Kết quả truy nã', 'C', function (r) { return DM.trangThaiTN[TN.tt[r]]; })]
      .concat(cotNguoi(function (r) { return L.ng[TN.luot[r]]; }, function (r) { return TN.luot[r]; }).filter(function (c) { return c.k !== 'truyNa'; }))
      .concat(cotVu(vuCon));
    if (ct === 'truytim') return [cc('soTT', 'Số', 'C', function (r) { return TT.so[r]; }, 'link'),
      cc('doiTuongTT', 'Đối tượng truy tìm', 'C', function (r) { return DM.doiTuongTT[TT.doiTuong[r]]; }, 'wrap'),
      cc('ngayTT', 'Ngày', 'C', function (r) { return D.chuNgay(TT.ngay[r]); }),
      cc('trangThaiTT', 'Kết quả', 'C', function (r) { return DM.trangThaiTT[TT.tt[r]]; })].concat(cotVu(vuCon));
    return [cc('soTK', 'Số tài khoản', 'C', function (r) { return TK.so[r]; }, 'link'),
      cc('nganHang', 'Ngân hàng', 'C', function (r) { return DM.nganHang[TK.nganHang[r]]; }),
      cc('chuTK', 'Chủ tài khoản', 'C', function (r) { return TK.chu[r]; })].concat(cotVu(vuCon));
  }
  /* cột bật sẵn – theo macDinh của v7.0 */
  function macDinhCot(ct) {
    if (ct === 'doituong') return ['hoTen', 'maDT', 'cccd', 'ngaySinh', 'maVu', 'toi', 'bpnc', 'truyNa', 'hanTT'];
    if (ct === 'hoso') return ['maVu', 'tenVu', loiDang() === 1 ? 'ngayKhoiTo' : 'ngayTiepNhan', 'toi', 'donVi', 'canBo', 'trangThai', 'hanTT'];
    if (ct === 'canbo') return ['canBo', 'dvCB', 'soVu', 'soDT'];
    if (ct === 'donvi') return ['donVi', 'soVu', 'soCB', 'soDT'];
    if (ct === 'vanban') return ['soVB', 'loaiVB', 'ngayVB', 'nguoiKy', 'hieuLuc', 'maVu'];
    if (ct === 'kntc') return ['maKN', 'phanLoaiKN', 'hinhThucKN', 'ngayKN', 'trangThaiKN', 'maVu'];
    if (ct === 'truyna') return ['soTN', 'hoTen', 'loaiTN', 'ngayTN', 'trangThaiTN', 'maVu'];
    if (ct === 'truytim') return ['soTT', 'doiTuongTT', 'ngayTT', 'trangThaiTT', 'maVu', 'donVi'];
    return ['soTK', 'nganHang', 'chuTK', 'maVu', 'toi', 'donVi'];
  }
  function khoaCot() { return S.chuThe === 'hoso' ? 'hoso' + loiDang() : S.chuThe; }
  /* chưa chọn tay: cột mặc định + cột của điều kiện đang đặt có nhiều giá trị (khoảng tuổi, nhiều tội danh…) */
  function cotTuDong(cat) {
    var mac = macDinhCot(S.chuThe), dyn = [], co = {};
    cat.forEach(function (c) { co[c.k] = 1; });
    KQ.dk.forEach(function (d) {
      if (co[d.id] && mac.indexOf(d.id) < 0 && dyn.indexOf(d.id) < 0 && (bienThien(d) || d.id === 'thuDoan')) dyn.push(d.id);
    });
    if (S.chuThe === 'hoso' && KQ.dk.some(function (d) { return TC_ID[d.id].khu === 'N'; })) dyn.push('soDT');
    return { chon: mac.concat(dyn), dyn: dyn };
  }
  function apCot(kq) {
    var cat = kq.cat = danhMucCot(S.chuThe), tu = cotTuDong(cat), chon = S.cot[khoaCot()];
    kq.tuDong = !chon; kq.dyn = chon ? [] : tu.dyn;
    var ds = kq.cot = cat.filter(function (c, j) { return j === 0 || (chon || tu.chon).indexOf(c.k) >= 0; });
    kq.dau = ds.map(function (c) { return c.lb; });
    kq.kieu = ds.map(function (c) { return c.kieu; });
    kq.o = function (kx) { return ds.map(function (c) { return c.f(kx); }); };
    return kq;
  }
  var DS_KQ = { tong: 0, khoa: [], dau: [], phu: '', cat: [], cot: [], kieu: [], dyn: [] };
  function lietKe() {
    var ct = S.chuThe, R = KQ.R, kq = { tong: 0, khoa: [], phu: '', thieu: 0 }, i, vuThay = {}, soVu = 0;
    function demVu(v) { if (!vuThay[v]) { vuThay[v] = 1; soVu++; } }
    if (CT[ct].mien !== 'L') {
      var hang = hangCon(R, ct);
      hang.forEach(function (r) { demVu(MIEN[CT[ct].mien].vu[r]); });
      kq.tong = hang.length; kq.khoa = hang; kq.phu = ', thuộc ' + so(soVu) + ' vụ việc, vụ án.';
      return apCot(kq);
    }
    var f = luotCuoi(R, null), kh = khoaCua(ct), nhom = {}, ds = [], ngThay = {}, soNg = 0;
    for (i = 0; i < N; i++) if (f[i]) {
      var u = kh(i), g = nhom[u];
      if (!g) { g = nhom[u] = { u: u, i: i, n: 0, vu: {}, sv: 0, ng: {}, sn: 0, cb: {}, sc: 0 }; ds.push(g); }
      g.n++;
      if (!g.vu[L.vu[i]]) { g.vu[L.vu[i]] = 1; g.sv++; }
      if (!g.ng[L.ng[i]]) { g.ng[L.ng[i]] = 1; g.sn++; }
      if (!g.cb[VU.cb[L.vu[i]]]) { g.cb[VU.cb[L.vu[i]]] = 1; g.sc++; }
      demVu(L.vu[i]);
      if (!ngThay[L.ng[i]]) { ngThay[L.ng[i]] = 1; soNg++; if (!NG.cccd[L.ng[i]]) kq.thieu++; }
    }
    kq.tong = ds.length;
    if (ct === 'doituong') kq.phu = ', thuộc ' + so(soVu) + ' vụ việc, vụ án.';
    else if (ct === 'hoso') kq.phu = ', với ' + so(soNg) + ' đối tượng khớp.';
    else if (ct === 'canbo') {
      ds.sort(function (a, b) { return b.sv - a.sv || tenCB(a.u).localeCompare(tenCB(b.u), 'vi'); });
      kq.phu = ', đang thụ lý ' + so(soVu) + ' ' + tuHoSo() + ' khớp.';
    } else {
      ds.sort(function (a, b) { return b.sv - a.sv; });
      kq.phu = ', đang thụ lý ' + so(soVu) + ' ' + tuHoSo() + ' khớp.';
    }
    kq.khoa = ds;
    return apCot(kq);
  }
  /* ô của lưới – như oBang của v7.0 */
  function oBang(x, kieu, idx) {
    if (kieu === 'link') return '<td class="sticky kn"><a class="link" data-xem="' + idx + '">' + esc(x) + '</a></td>';
    if ((kieu === 'han' || kieu === 'td') && window.H31) { var o31 = H31.o(x); if (o31) return o31; }
    var m = /^(.*) ⟨(\+\d+ vụ)⟩$/.exec(x);
    if (m) return '<td class="kn">' + esc(m[1]) + '<span class="badge" title="Còn khớp ở vụ khác">' + m[2] + '</span></td>';
    if (x === '' || x == null) x = '—';
    if (kieu === 'main') return '<td class="col-main" title="' + esc(x) + '"><div class="clamp">' + esc(x) + '</div></td>';
    if (kieu === 'wrap' || kieu === 'td') return '<td class="wrap" title="' + esc(x) + '"><div class="clamp">' + esc(x) + '</div></td>';
    return '<td class="kn">' + esc(x) + '</td>';
  }
  function veThanhBang(kq) {
    var dyn = kq.cot.filter(function (c) { return kq.dyn.indexOf(c.k) >= 0; }).map(function (c) { return c.lb; });
    $('#dc_bangDem').innerHTML = 'Đang hiện <b>' + kq.cot.length + '</b>/' + kq.cat.length + ' cột' +
      (kq.tuDong ? '' : ' <span class="tcth-bar__n">· đã chọn tay</span>') +
      (dyn.length ? ' <span class="tcth-bar__n">· tự thêm theo điều kiện: ' + esc(dyn.join(', ')) + '</span>' : '');
  }
  function vePhanTrang(tong, soTr, tu) {
    var den = Math.min(tu + MOI_TRANG, tong), ds = [], i;
    if (soTr <= 7) { for (i = 1; i <= soTr; i++) ds.push(i); }
    else {
      ds.push(1);
      var a = Math.max(2, S.trang - 1), b = Math.min(soTr - 1, S.trang + 1);
      if (a > 2) ds.push(0);
      for (i = a; i <= b; i++) ds.push(i);
      if (b < soTr - 1) ds.push(0);
      ds.push(soTr);
    }
    var pt = $('#dc_phanTrang');
    pt.hidden = false;
    pt.innerHTML = '<span>Hiển thị <b>' + so(tu + 1) + '–' + so(den) + '</b> trong <b>' + so(tong) + '</b> ' + tenCT() + '</span>' +
      '<span class="phan-trang__nut"><button type="button" data-trang="' + (S.trang - 1) + '"' + (S.trang === 1 ? ' disabled' : '') + ' title="Trang trước">' + ic('chev-left') + '</button>' +
      ds.map(function (n) { return n ? '<button type="button" data-trang="' + n + '"' + (n === S.trang ? ' class="is-on"' : '') + '>' + n + '</button>' : '<span class="cach">…</span>'; }).join('') +
      '<button type="button" data-trang="' + (S.trang + 1) + '"' + (S.trang === soTr ? ' disabled' : '') + ' title="Trang sau">' + ic('chev-right') + '</button></span>' +
      '<label class="tcth-trang">Số bản ghi/Trang <select id="dc_selTrang">' + [20, 50, 100].map(function (n) {
        return '<option' + (n === MOI_TRANG ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>';
  }
  function veKetQua() {
    MOI_TRANG = S.moiTrang || 20;
    var card = $('#dc_cardKQ'), coY = KQ.dk.length > 0 || S.daChon;
    card.hidden = !coY;
    if (!coY) { DS_KQ = { tong: 0, khoa: [], dau: [], phu: '', cat: [], cot: [], kieu: [], dyn: [] }; if (window.H31) H31.veDai(S, null, []); return; }
    var kq = DS_KQ = (window.H31 ? H31.sapXep(lietKe(), S) : lietKe()), tong = kq.tong, soTrang = Math.max(1, Math.ceil(tong / MOI_TRANG));
    if (S.trang > soTrang) S.trang = soTrang;
    $('#dc_kqDau').innerHTML = tong ? 'Tìm thấy <b id="dc_kqSo">' + so(tong) + '</b> ' + tenCT() + kq.phu : 'Không tìm thấy <b id="dc_kqSo">0</b> ' + tenCT() + ' nào.';
    $('#dc_kqDau').classList.toggle('is-0', !tong);
    if (window.H31) H31.veDai(S, CT[S.chuThe].mien === 'L' && tong ? luotCuoi(KQ.R, null) : null, KQ.dk);
    var g = $('#dc_ghiChuDD');
    g.hidden = !(S.chuThe === 'doituong' && kq.thieu > 0);
    g.innerHTML = 'Lưu ý: <b>' + so(kq.thieu) + '</b> người trong số này chưa có số định danh cá nhân, nên một người có thể đang bị đếm thành hai.';
    var noi = $('#dc_boxNoi');
    noi.hidden = !(tong === 0 && KQ.dk.length > 0);
    if (!noi.hidden) {
      var gy = '', coLoi = false;
      KQ.dk.forEach(function (d) {
        var n = demThu(d, null);
        if (n) { coLoi = true; gy += '<button class="btn" type="button" data-bo="' + d.id + '">Bỏ ý “' + esc(chuY(d)) + '” → còn ' + so(n) + ' ' + tenCT() + '</button>'; }
      });
      if (!coLoi) for (var kk = 2; kk <= KQ.dk.length; kk++) {
        var n2 = demKQ(tinh(KQ.dk.slice(0, KQ.dk.length - kk), KQ.qua.slice(0, KQ.dk.length - kk)));
        if (n2) { gy += '<button class="btn" type="button" data-bo-cuoi="' + kk + '">Bỏ ' + kk + ' ý sau cùng → còn ' + so(n2) + ' ' + tenCT() + '</button>'; break; }
      }
      noi.innerHTML = '<span class="nl-nho">Thử bớt một ý:</span>' + gy;
    }
    $('#dc_khuBang').hidden = !tong;
    if (!tong) return;
    var dau = (S.trang - 1) * MOI_TRANG;
    $('#dc_bang thead').innerHTML = '<tr><th class="c">STT</th>' + kq.dau.map(function (x, k) {
      return window.H31 ? H31.tieuDe(x, k, S) : '<th' + (k === 0 ? ' class="sticky"' : '') + '>' + esc(x) + '</th>'; }).join('') + '</tr>';
    var tb = '';
    kq.khoa.slice(dau, dau + MOI_TRANG).forEach(function (kx, k) {
      tb += '<tr data-xem-dong="' + (dau + k) + '"><td class="c">' + (dau + k + 1) + '</td>' +
        kq.o(kx).map(function (x, j) { return oBang(x, kq.kieu[j], dau + k); }).join('') + '</tr>';
    });
    $('#dc_bang tbody').innerHTML = tb;
    veThanhBang(kq);
    vePhanTrang(tong, soTrang, dau);
  }
  function loiDang() { var lh = dkCua('loaiHS'); return lh && lh.chon.length === 1 ? lh.chon[0] : -1; }
  function veLoi() {
    var dang = loiDang();
    $('#dc_boxLoi').innerHTML = LOI_VAO.map(function (x, k) {
      var on = S.chuThe === x[0] && (x[0] !== 'hoso' || dang === x[1]);
      return '<button class="seg__b' + (on ? ' is-on' : '') + '" type="button" data-loi="' + k + '" title="' + esc(x[3] || CT[x[0]].moTa) + '">' + esc(x[2] || CT[x[0]].mo) + '</button>';
    }).join('');
  }
  function chonLoi(k) {
    var x = LOI_VAO[k], d = dkCua('loaiHS');
    S.chuThe = x[0]; S.daChon = true; S.trang = 1;
    if (x[0] === 'hoso') { if (!d) { d = dkMoi('loaiHS'); S.dk.push(d); } d.chon = [x[1]]; }
  }
  function ve() {
    tinhLai(); veLoi(); veCau(); veHoi(); veKetQua();
    var ptc = $('#dc_ptCount'); if (ptc) ptc.textContent = KQ.dk.length || S.daChon ? so(DS_KQ.tong) + ' ' + tenCT() : 'Bản gợi ý';
    if (document.body.classList.contains('is-dachieu')) {
      var mainPtc = document.getElementById('ptCount');
      if (mainPtc) mainPtc.textContent = so(DS_KQ.tong) + ' ' + tenCT();
    }
  }

  /* ================= HỘP CHỌN ================= */
  function dong(o, v, ten, n, on, them) {
    return '<button class="nl-o ' + (o || '') + (on ? ' is-on' : '') + (n === 0 && !on ? ' is-0' : '') + '" type="button" data-v="' + v + '">' + (them || '') +
      '<span class="nl-o__k">' + (on ? ic('check', 'ic--12') : '') + '</span><span class="nl-o__t">' + esc(ten) + '</span><span class="nl-o__n">' + so(n) + '</span></button>';
  }
  function veHop() {
    var md = $('#dc_mdChon'), body = $('#dc_mdChonBody'), cuon = $('#dc_hopDS') ? $('#dc_hopDS').scrollTop : 0, h = '';
    if (!P) { md.classList.remove('show'); return; }
    if (P.loai === 'them') { veThem(); return; }
    $('#dc_mdChonBo').hidden = P.loai !== 'tc';
    if (P.loai === 'chuThe') {
      $('#dc_mdChonTitle').textContent = 'Muốn tìm gì?';
      var lh = dkCua('loaiHS'), loaiDang = lh && lh.chon.length === 1 ? lh.chon[0] : -1;
      h = '<div class="nl-ds nl-ds--2" id="dc_hopDS">' + LOI_VAO.map(function (x, k) {
        var c = CT[x[0]], on = S.chuThe === x[0] && (x[0] !== 'hoso' || loaiDang === x[1]);
        return '<button class="nl-o nl-o--2' + (on ? ' is-on' : '') + '" type="button" data-loi="' + k + '"><span class="nl-o__k">' + (on ? ic('check', 'ic--12') : '') + '</span>' +
          '<span class="nl-o__t">' + esc(x[2] || c.mo) + '<small>' + esc(x[3] || c.moTa) + '</small></span></button>';
      }).join('') + '</div>';
    } else if (P.loai === 'chu') {
      $('#dc_mdChonTitle').textContent = P.id ? TC_ID[P.id].ten : 'Tên, số, mã?';
      h = '<div class="nl-o4">' + (P.id ? [P.id] : ['hoTen', 'cccd', 'maDT', 'maVu', 'soVB', 'soTK']).map(function (id) {
        var d0 = dkCua(id);
        return '<label class="fld"><input class="fld__ctl" data-chu="' + id + '" placeholder=" " value="' + esc(d0 ? d0.chu : '') + '"><span class="fld__lb">' + esc(TC_ID[id].ten) + '</span></label>';
      }).join('') + '</div>';
    } else {
      var d = dkCua(P.id), t = TC_ID[P.id], dem;
      var goc = t.nhom ? NHOM_VAI[t.nhom][0] : t;
      $('#dc_mdChonTitle').textContent = (goc.hoiCT && goc.hoiCT[S.chuThe]) || (t.mien !== 'L' && CT[S.chuThe].mien !== t.mien && t.hoiNgoai) || goc.hoi || t.hoi || t.ten;
      if (t.nhom) {
        h += '<div class="seg nl-vai">' + NHOM_VAI[t.nhom].map(function (x) {
          var ban2 = x.id !== t.id && dkCua(x.id) && coGT(dkCua(x.id));
          return '<button class="seg__b' + (x.id === t.id ? ' is-on' : '') + '" type="button" data-vai="' + x.id + '"' + (ban2 ? ' disabled' : '') + '>' + esc(x.vai) + '</button>';
        }).join('') + '</div>';
      }
      if (t.kieu === 'ds') {
        dem = t.gt.map(function (_, v) { return demThu(d, ban(d, { chon: [v] })); });
        var thuTu = t.gt.map(function (_, k) { return k; });
        if (!t.thuTu) thuTu.sort(function (a, b) { return dem[b] - dem[a] || a - b; });
        if (t.gt.length > 14) h += '<label class="fld nl-tim"><input class="fld__ctl" id="dc_hopTim" placeholder=" " value="' + esc(P.tim || '') + '"><span class="fld__lb">Tìm trong danh sách</span></label>';
        var q = khongDau(P.tim || '');
        h += '<div class="nl-ds" id="dc_hopDS">';
        thuTu.forEach(function (v) { if (q && khongDau(t.gt[v]).indexOf(q) < 0) return; h += dong('', v, t.gt[v], dem[v], d.chon.indexOf(v) >= 0); });
        h += '</div>';
      } else if (t.kieu === 'cay') {
        var mo = S.moNut[t.id] || (S.moNut[t.id] = {});
        h += '<div class="nl-ds" id="dc_hopDS">';
        var veNut = function (k) {
          var coCon = t.con[k].length > 0;
          h += dong('nl-o--cay lv' + t.bac[k], k, t.cay[k].day || t.cay[k].ten, demThu(d, ban(d, { chon: [k] })), d.chon.indexOf(k) >= 0,
            coCon ? '<span class="nl-o__mo" data-nut="' + k + '" title="Xem cấp dưới">' + ic(mo[k] ? 'chev-down' : 'chev-right') + '</span>' : '<span class="nl-o__mo"></span>');
          if (coCon && mo[k]) t.con[k].forEach(veNut);
        };
        t.cay.forEach(function (n, k) { if (n.cha < 0) veNut(k); });
        h += '</div>';
      } else if (t.kieu === 'khoang') {
        h += '<div class="nl-ds" id="dc_hopDS">';
        BANG_TUOI.forEach(function (b, k) { h += dong('', k, b[2], demThu(d, ban(d, { chon: [k], tu: null, den: null })), d.chon.indexOf(k) >= 0); });
        h += '</div><div class="nl-hang"><span class="nl-nho">Hoặc gõ khoảng tuổi</span>' +
          '<label class="fld"><input class="fld__ctl" id="dc_hopTu" inputmode="numeric" placeholder=" " value="' + (d.tu == null ? '' : d.tu) + '"><span class="fld__lb">Từ tuổi</span></label>' +
          '<label class="fld"><input class="fld__ctl" id="dc_hopDen" inputmode="numeric" placeholder=" " value="' + (d.den == null ? '' : d.den) + '"><span class="fld__lb">Đến tuổi</span></label></div>';
      } else if (t.kieu === 'ngay') {
        var nhanh = [['Tháng này', kThang(THANG_NAY, NAM_NAY)], ['Quý này', kQuy(Math.ceil(THANG_NAY / 3), NAM_NAY)], ['6 tháng đầu năm nay', [D.soNgay(1, 1, NAM_NAY), D.soNgay(30, 6, NAM_NAY)]],
          ['Năm nay', kNam(NAM_NAY)], ['Năm ngoái', kNam(NAM_NAY - 1)]];
        if (window.H31) nhanh = H31.nhanh(nhanh);
        h += '<div class="nl-ds' + (window.H31 ? ' h31-nhanh' : '') + '" id="dc_hopDS">';
        nhanh.forEach(function (x) {
          var n = demThu(d, ban(d, { tu: x[1][0], den: x[1][1] })), on = d.tu === x[1][0] && d.den === x[1][1];
          h += '<button class="nl-o' + (on ? ' is-on' : '') + (n || on ? '' : ' is-0') + '" type="button" data-ngay="' + x[1][0] + ',' + x[1][1] + '"><span class="nl-o__k">' +
            (on ? ic('check', 'ic--12') : '') + '</span><span class="nl-o__t">' + x[0] + '</span><span class="nl-o__n">' + so(n) + '</span></button>';
        });
        h += '</div><div class="nl-hang"><span class="nl-nho">Hoặc gõ khoảng ngày</span><div class="drange">' + ic('calendar', 'ic') +
          '<input id="dc_hopTu" placeholder="Từ ngày" value="' + D.chuNgay(d.tu) + '"><input id="dc_hopDen" placeholder="Đến ngày" value="' + D.chuNgay(d.den) + '"></div></div>';
      }
    }
    if (window.H31 && P.loai === 'tc' && P.id === 'thuDoan') h += H31.hopTD(dkCua('thuDoan'));
    h += '<p class="nl-dem" id="dc_hopDem">Đang khớp: <b>' + so(demKQ(KQ.R)) + '</b> ' + tenCT() + '</p>';
    body.innerHTML = (P.tuNhom != null ? '<button class="btn btn--tiny v33-lui" type="button" data-nhom-ve="' + P.tuNhom + '">' + ic('chev-left') + 'Quay lại</button>' : '') + h;
    if (window.DS && DS.wire) DS.wire(body);
    md.classList.add('show');
    if ($('#dc_hopDS')) $('#dc_hopDS').scrollTop = cuon;
  }
  function moHop(loai, id) {
    if (loai === 'tc' && !dkCua(id)) S.dk.push(dkMoi(id));
    P = { loai: loai, id: id, tim: '' };
    veHop();
  }
  function dongHop() { P = null; S.dk = S.dk.filter(coGT); veHop(); ve(); }
  function capNhat() { S.trang = 1; ve(); veHop(); }

  /* ---------- ngăn xem nhanh + bắc cầu sang chiều khác ---------- */
  function kv(ds) { return '<dl class="dw-kv">' + ds.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + (x[2] ? x[1] : esc(x[1])) + '</dd>'; }).join('') + '</dl>'; }
  function bang(dau, hang) {
    return '<div class="tbl-wrap"><table class="tbl tbl--sub"><thead><tr>' + dau.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (hang.length ? hang.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr class="empty"><td colspan="' + dau.length + '">Chưa có dữ liệu</td></tr>') + '</tbody></table></div>';
  }
  function kvVu(v) {
    return kv([['Mã vụ việc/vụ án', VU.ma[v]], ['Tên', VU.ten[v]], ['Tội danh', toiVu(v)], ['Đơn vị thụ lý', DM.cayDV[VU.dv[v]].day], ['Cán bộ thụ lý', tenCB(VU.cb[v])],
      ['Ngày tiếp nhận', D.chuNgay(VU.tiepNhan[v])], ['Ngày khởi tố', D.chuNgay(VU.khoiTo[v]) || '—'], ['Trạng thái', DM.trangThai[VU.tt[v]]]]);
  }
  var NHAY = null; /* nút bắc cầu của ngăn đang mở */
  function moNgan(stt) {
    var ct = S.chuThe, kx = DS_KQ.khoa[stt], h = '', tieu = '', k, ds = [], nut = '';
    NHAY = null;
    if (ct === 'doituong') {
      var p = kx.u; tieu = 'Đối tượng ' + NG.ma[p];
      h = kv([['Họ tên', NG.ten[p]], ['Số CCCD', NG.cccd[p] || '<span class="badge badge--warn">Chưa có số định danh cá nhân</span>', !NG.cccd[p]], ['Ngày sinh', (window.H31 ? H31.chuNgayDu(NG.sinh[p]) : D.chuNgay(NG.sinh[p])) + ' (' + D.tuoiNay[p] + ' tuổi)'],
        ['Giới tính', DM.gioi[NG.gioi[p]]], ['Dân tộc', DM.danToc[NG.danToc[p]]], ['Quốc tịch', DM.quocTich[NG.quocTich[p]]], ['Nơi thường trú', COT.thuongTru(kx.i)]]);
      for (k = 0; k < N; k++) if (L.ng[k] === p && MIEN.L.trong[k]) ds.push([VU.ma[L.vu[k]], toiVu(L.vu[k]) + ', khoản ' + L.khoan[k], COT.donVi(k), COT.trangThai(k)]);
      h += '<h4>Các vụ việc, vụ án của đối tượng trong phạm vi được xem</h4>' + bang(['Mã vụ việc/vụ án', 'Tội danh', 'Đơn vị thụ lý', 'Trạng thái'], ds);
    } else if (ct === 'hoso') {
      var v = kx.u; tieu = (VU.khoiTo[v] >= 0 ? 'Vụ án ' : 'Vụ việc ') + VU.ma[v];
      h = kvVu(v);
      for (k = 0; k < N; k++) if (L.vu[k] === v) ds.push([NG.ma[L.ng[k]], NG.ten[L.ng[k]], L.tuoiHV[k] + ' tuổi', DM.bpnc[L.bpnc[k]]]);
      h += '<h4>Đối tượng trong vụ</h4>' + bang(['Mã đối tượng', 'Họ tên', 'Tuổi khi thực hiện hành vi', 'Biện pháp ngăn chặn'], ds);
      var vb = 0; for (k = 0; k < VB.vu.length; k++) if (VB.vu[k] === v) vb++;
      NHAY = { chuThe: 'vanban', id: 'maVu', chu: VU.ma[v] }; nut = 'Xem ' + vb + ' văn bản tố tụng của vụ này';
    } else if (ct === 'canbo') {
      var c = kx.u; tieu = 'Cán bộ ' + tenCB(c);
      h = kv([['Họ tên', tenCB(c)], ['Đơn vị', DM.cayDV[DM.canBoDV[c]].day], ['Số ' + tuHoSo() + ' khớp đang thụ lý', so(kx.sv)], ['Số đối tượng trong các vụ đó', so(kx.sn)]]);
      Object.keys(kx.vu).slice(0, 50).forEach(function (v2) { ds.push([VU.ma[v2], VU.ten[v2], D.chuNgay(VU.tiepNhan[v2]), DM.trangThai[VU.tt[v2]]]); });
      h += '<h4>Các ' + tuHoSo() + ' khớp điều kiện mà cán bộ này đang thụ lý</h4>' + bang(['Mã vụ việc/vụ án', 'Tên', 'Ngày tiếp nhận', 'Trạng thái'], ds);
      NHAY = { chuThe: 'hoso', id: 'canBo', v: c }; nut = 'Xem ' + kx.sv + ' ' + tuHoSo() + ' này';
    } else if (ct === 'donvi') {
      var dv = kx.u; tieu = DM.cayDV[dv].ten;
      h = kv([['Đơn vị', DM.cayDV[dv].day], ['Số ' + tuHoSo() + ' khớp đang thụ lý', so(kx.sv)], ['Số cán bộ thụ lý', so(kx.sc)], ['Số đối tượng trong các vụ đó', so(kx.sn)]]);
      var theoCB = {}; Object.keys(kx.vu).forEach(function (v2) { theoCB[VU.cb[v2]] = (theoCB[VU.cb[v2]] || 0) + 1; });
      Object.keys(theoCB).sort(function (a, b) { return theoCB[b] - theoCB[a]; }).forEach(function (c2) { ds.push([tenCB(c2), so(theoCB[c2])]); });
      h += '<h4>Cán bộ của đơn vị đang thụ lý các vụ khớp điều kiện</h4>' + bang(['Cán bộ', 'Số ' + tuHoSo() + ' khớp'], ds);
      NHAY = { chuThe: 'canbo', id: 'donVi', v: dv }; nut = 'Xem ' + kx.sc + ' cán bộ này';
    } else {
      var vv = MIEN[CT[ct].mien].vu[kx], cs = DS_KQ.cat.filter(function (c) { return c.n !== 'H'; });
      tieu = hoa(CT[ct].ten) + ' ' + cs[0].f(kx);
      h = kv(cs.map(function (c) { return [c.lb, c.f(kx)]; })) + '<h4>Thuộc vụ việc, vụ án</h4>' + kvVu(vv);
      NHAY = { chuThe: 'hoso', id: 'maVu', chu: VU.ma[vv] }; nut = 'Xem vụ này';
    }
    $('#dc_dwTitle').textContent = tieu; $('#dc_dwBody').innerHTML = h;
    if (window.H31) H31.sauNgan(ct, kx, $('#dc_dwBody'));
    $('#dc_dwNhay').hidden = !NHAY; $('#dc_dwNhay').textContent = nut;
    $('#dc_dw').classList.add('show');
  }
  /* bắc cầu: đổi thứ đem ra tìm, giữ các ý về hồ sơ đang có và thêm một ý chỉ tới bản ghi vừa xem */
  function nhay() {
    var x = NHAY; if (!x) return;
    S.dk = S.dk.filter(function (d) { return coGT(d) && TC_ID[d.id].khu === 'H' && d.id !== x.id; });
    var d = dkMoi(x.id); if (x.chu) d.chu = x.chu; else d.chon = [x.v];
    S.dk.push(d); S.chuThe = x.chuThe; S.chuaHieu = []; S.trang = 1; S.daChon = true;
    datCau('');
    $('#dc_dw').classList.remove('show'); ve(); window.scrollTo(0, 0);
  }

  /* ================= SỰ KIỆN ================= */
  function timCau(cau) {
    var giu = loiDang(), truocDo = S.chuThe, kq = hieu(cau, S.chuThe);
    /* câu không nêu thứ muốn tìm → giữ thứ đang chọn ở hàng "Muốn tìm" (kể cả vụ việc hay vụ án) */
    if (!kq.coChuThe && truocDo === 'hoso' && giu >= 0 && !kq.dk.some(function (d) { return d.id === 'loaiHS'; })) { var lh = dkMoi('loaiHS'); lh.chon = [giu]; kq.dk.push(lh); }
    S.chuThe = kq.chuThe; S.dk = kq.dk; S.chuaHieu = kq.chuaHieu; S.trang = 1; S.cachGhi = kq.cachGhi || []; S.sx = null;
    S.daChon = String(cau).trim() !== '' && S.chuThe !== 'doituong'; /* đã rõ muốn tìm gì thì bày danh sách dù chưa có điều kiện */
    ve();
    if (!kq.dk.length && !S.daChon) DS.toast(kq.chuaHieu.length ? 'Chưa hiểu câu này – bấm một câu hỏi bên dưới để chọn' : 'Gõ điều muốn tìm, hoặc bấm một câu hỏi bên dưới', true);
  }
  function docNgay(s) {
    var m = /^\s*(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})\s*$/.exec(s || '');
    if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return null;
    return D.soNgay(+m[1], +m[2], +m[3]);
  }
  function bo(id) { S.dk = S.dk.filter(function (d) { return d.id !== id; }); S.trang = 1; }
  function datCau(c) { S.cauMau = c; } /* v3.2: không còn ô gõ; mẫu hay dùng chạy qua bộ hiểu câu ở phía sau */
  document.addEventListener('click', function (e) {
    var b, d, t, v; if (!e.target.closest('#pnC, #dc_dw, #dc_mdChon, #dc_mdCot')) return;
    if (e.target.closest('#dc_btnTim')) { timCau($('#dc_oCau').value); return; }
    if (e.target.closest('#dc_btnLamLai')) { datCau(''); S.dk = S.dk.filter(function (x) { return x.id === 'loaiHS'; }); S.chuaHieu = []; S.cachGhi = []; S.sx = null; S.daChon = true; ve(); return; }
    if ((b = e.target.closest('[data-vd]'))) { var cau = b.getAttribute('data-vd') || b.textContent; datCau(cau); timCau(cau); return; }
    if ((b = e.target.closest('[data-loi]'))) { chonLoi(+b.getAttribute('data-loi')); if (P) dongHop(); else ve(); return; }
    if (e.target.closest('[data-chuthe]')) { moHop('chuThe'); return; }
    if ((b = e.target.closest('[data-sua]'))) { v = b.getAttribute('data-sua'); moHop(TC_ID[v] && TC_ID[v].kieu === 'chu' ? 'chu' : 'tc', v); oChuFocus(); return; }
    if ((b = e.target.closest('[data-hoi]'))) { moHop('tc', b.getAttribute('data-hoi')); return; }
    if ((b = e.target.closest('[data-hoi-chu]'))) { moHop('chu', b.getAttribute('data-hoi-chu')); oChuFocus(); return; }
    if (e.target.closest('#dc_btnHoiHet')) { S.hoiHet = true; veHoi(); return; }
    if ((b = e.target.closest('[data-bo]'))) { bo(b.getAttribute('data-bo')); ve(); return; }
    if ((b = e.target.closest('[data-bo-cuoi]'))) { KQ.dk.slice(-(+b.getAttribute('data-bo-cuoi'))).forEach(function (x) { bo(x.id); }); ve(); return; }
    if ((b = e.target.closest('[data-trang]'))) { S.trang = +b.getAttribute('data-trang'); ve(); $('#dc_cardKQ').scrollIntoView({ block: 'nearest' }); return; }
    if ((b = e.target.closest('[data-xem]') || e.target.closest('#dc_bang tbody tr[data-xem-dong]'))) {
      var dongB = b.closest('tr');
      document.querySelectorAll('#dc_bang tbody tr.is-sel').forEach(function (x) { x.classList.remove('is-sel'); });
      if (dongB) dongB.classList.add('is-sel');
      moNgan(+(b.getAttribute('data-xem') || b.getAttribute('data-xem-dong'))); return;
    }
    if (e.target.closest('#dc_dwNhay')) { nhay(); return; }
    if (e.target.closest('[data-dw-close]')) { $('#dc_dw').classList.remove('show'); return; }
    if ((b = e.target.closest('[data-thu]'))) { var tab = $('.tab[data-tab="pnTim"]'); if (tab) tab.click(); window.scrollTo(0, 0); datCau(b.getAttribute('data-thu')); timCau(b.getAttribute('data-thu')); return; }
    if (!P) return;
    if (e.target.closest('#dc_mdChonOk') || e.target.closest('#dc_mdChonX') || e.target === $('#dc_mdChon')) { dongHop(); return; }
    if (e.target.closest('#dc_mdChonBo')) { bo(P.id); dongHop(); return; }
    if (P.loai !== 'tc') return;
    d = dkCua(P.id); t = TC_ID[P.id];
    if ((b = e.target.closest('[data-vai]'))) { v = b.getAttribute('data-vai'); if (v !== P.id && !b.disabled) { S.dk = S.dk.filter(function (y) { return y === d || y.id !== v; }); d.id = v; P.id = v; if (TC_ID[v].kieu === 'cay') S.moNut[v] = S.moNut[t.id]; capNhat(); } return; }
    if ((b = e.target.closest('[data-nut]'))) { v = +b.getAttribute('data-nut'); S.moNut[t.id][v] = !S.moNut[t.id][v]; veHop(); return; }
    if ((b = e.target.closest('[data-ngay]'))) {
      if (b.classList.contains('is-0')) return;
      v = b.getAttribute('data-ngay').split(',');
      if (d.tu === +v[0] && d.den === +v[1]) d.tu = d.den = null; else { d.tu = +v[0]; d.den = +v[1]; }
      capNhat(); return;
    }
    if ((b = e.target.closest('.nl-o[data-v]'))) {
      if (b.classList.contains('is-0')) return;
      v = +b.getAttribute('data-v');
      var k = d.chon.indexOf(v);
      if (k >= 0) d.chon.splice(k, 1); else d.chon.push(v);
      if (t.kieu === 'khoang') d.tu = d.den = null;
      d.loaiTru = false;
      capNhat(); return;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'dc_oCau') { e.preventDefault(); timCau(e.target.value); }
    if (e.key === 'Escape' && P) dongHop();
  });
  document.addEventListener('input', function (e) {
    var el = e.target, id;
    if (el.id === 'dc_hopTim' && P) { P.tim = el.value; var p = el.selectionStart; veHop(); var o = $('#dc_hopTim'); o.focus(); o.setSelectionRange(p, p); return; }
    if ((id = el.getAttribute && el.getAttribute('data-chu')) && P) {
      var d = dkCua(id); if (!d) { d = dkMoi(id); S.dk.push(d); }
      d.chu = el.value; S.trang = 1; ve();
      $('#dc_hopDem').innerHTML = 'Đang khớp: <b>' + so(demKQ(KQ.R)) + '</b> ' + tenCT();
    }
  });
  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (!P || P.loai !== 'tc' || (id !== 'dc_hopTu' && id !== 'dc_hopDen')) return;
    var d = dkCua(P.id), t = TC_ID[P.id], gt = e.target.value.trim(), v;
    if (t.kieu === 'khoang') { v = gt === '' ? null : parseInt(gt, 10); if (v != null && isNaN(v)) v = null; d.chon = []; }
    else { v = gt === '' ? null : docNgay(gt); if (gt !== '' && v == null) { DS.toast('Ngày gõ theo dạng ngày/tháng/năm, ví dụ 01/01/2026', true); return; } }
    if (id === 'dc_hopTu') d.tu = v; else d.den = v;
    if (d.tu != null && d.den != null && d.tu > d.den) { var x = d.tu; d.tu = d.den; d.den = x; }
    S.trang = 1; ve();
    setTimeout(function () {
      var dang = document.activeElement && document.activeElement.id;
      veHop();
      if (dang === 'dc_hopTu' || dang === 'dc_hopDen') { var o2 = $('#' + dang); if (o2) { o2.focus(); o2.select(); } }
    }, 0);
  });

  /* B-417 v3.3 · Hộp "Thêm điều kiện": hỏi từng câu, nút to. Về cái gì? → Điều gì? → chọn giá trị. */
  var GOI_NHOM = {
    doituong: 'Họ tên, CCCD, tuổi, giới tính, nơi thường trú, biện pháp ngăn chặn',
    hoso: 'Tội danh, thủ đoạn, nơi xảy ra, trạng thái, thời hạn',
    thoigian: 'Ngày tiếp nhận, ngày xảy ra, ngày khởi tố',
    canbo: 'Cán bộ nào đang thụ lý', donvi: 'Đơn vị nào đang thụ lý',
    vanban: 'Loại văn bản, ngày ký, người ký, hiệu lực',
    kntc: 'Khiếu nại hay tố cáo, đã giải quyết chưa',
    truyna: 'Loại truy nã, đã bắt được chưa',
    truytim: 'Truy tìm ai, cái gì, đã tìm thấy chưa',
    taikhoan: 'Ngân hàng, số tài khoản'
  };
  var NHOM_ID = {}; NHOM_LQ.forEach(function (g) { NHOM_ID[g.k] = g; });
  function dsTruong(g) { return g.ds.filter(function (id) { return !(id === 'loaiHS' && S.chuThe === 'hoso'); }); }
  function tenNhom(g) { return g.k === S.chuThe ? 'Thông tin ' + tenCT() : g.ten; }
  function moTruong(id, tuNhom) {
    moHop(TC_ID[id].kieu === 'chu' ? 'chu' : 'tc', id);
    P.tuNhom = tuNhom; veHop();
    if (TC_ID[id].kieu === 'chu') oChuFocus();
  }
  function veThem() {
    var md = $('#dc_mdChon'), h = '', ct = S.chuThe;
    $('#dc_mdChonBo').hidden = true;
    if (!P.nhom) {
      var dau = [], sau = [];
      NHOM_LQ.forEach(function (g) {
        if (g.k === ct) dau.unshift(g); else if (g.k === 'thoigian' && CT[ct].mien === 'L') dau.push(g); else sau.push(g);
      });
      var the = function (g) {
        var n = dsTruong(g).filter(daDat).length;
        return '<button class="v33-the" type="button" data-nhom="' + g.k + '">' + ic(g.ic, 'ic') + '<span class="v33-the__t">' + esc(tenNhom(g)) +
          (n ? '<span class="badge" title="Số điều kiện đang đặt">' + n + '</span>' : '') + '<small>' + esc(g.k === ct && (ct === 'canbo' || ct === 'donvi') ? 'Tên ' + tenCT() : GOI_NHOM[g.k]) + '</small></span></button>';
      };
      $('#dc_mdChonTitle').textContent = 'Thêm điều kiện về cái gì?';
      h = '<div class="v33-o"><div class="v33-o__g">Của chính ' + esc(tenCT()) + '</div>' + dau.map(the).join('') +
        '<div class="v33-o__g">Liên quan đến</div>' + sau.map(the).join('') + '</div>';
    } else {
      var g = NHOM_ID[P.nhom];
      $('#dc_mdChonTitle').textContent = tenNhom(g) + ' – điều gì?';
      h = '<button class="btn btn--tiny v33-lui" type="button" data-nhom-ve="">' + ic('chev-left') + 'Chọn nhóm khác</button><div class="nl-ds nl-ds--2">' +
        dsTruong(g).map(function (id) {
          var t = TC_ID[id], co = daDat(id), hoi = (t.hoiCT && t.hoiCT[ct]) || t.hoi || t.hoiNgoai || '';
          return '<button class="nl-o nl-o--2' + (co ? ' is-on' : '') + '" type="button" data-truong="' + id + '"><span class="nl-o__k">' + (co ? ic('check', 'ic--12') : '') + '</span>' +
            '<span class="nl-o__t">' + esc(t.ten) + '<small>' + esc(co ? 'Đang chọn: ' + chuGT(dkCua(id)) : hoi) + '</small></span></button>';
        }).join('') + '</div>';
    }
    h += '<p class="nl-dem" id="dc_hopDem">Đang khớp: <b>' + so(demKQ(KQ.R)) + '</b> ' + tenCT() + '</p>';
    $('#dc_mdChonBody').innerHTML = h;
    md.classList.add('show');
  }
  document.addEventListener('click', function (e) {
    var b;
    if (!e.target.closest('#pnC, #dc_mdChon')) return; if (e.target.closest('#dc_btnThem')) { P = { loai: 'them', nhom: null }; veHop(); return; }
    if ((b = e.target.closest('[data-nhom]'))) {
      var g = NHOM_ID[b.getAttribute('data-nhom')], ds = dsTruong(g);
      if (ds.length === 1) moTruong(ds[0], ''); else { P = { loai: 'them', nhom: g.k }; veHop(); }
      return;
    }
    if ((b = e.target.closest('[data-truong]'))) { moTruong(b.getAttribute('data-truong'), P && P.nhom || ''); return; }
    if ((b = e.target.closest('[data-nhom-ve]'))) {
      S.dk = S.dk.filter(coGT); ve();
      P = { loai: 'them', nhom: b.getAttribute('data-nhom-ve') || null }; veHop(); return;
    }
  });

  /* B-417 v3.2 · menu thả xuống của hàng "Điều kiện" + hộp Chọn cột */
  function oChuFocus() { setTimeout(function () { var o = document.querySelector('#dc_mdChonBody [data-chu]'); if (o) o.focus(); }, 0); }
  function dongMenu(tru) { document.querySelectorAll('.v32-dd.is-open').forEach(function (x) { if (x !== tru) x.classList.remove('is-open'); }); }
  var tamCot = [], tamTuDong = false;
  var TEN_NHOM_COT = { N: 'Về đối tượng', H: 'Về vụ việc, vụ án', S: 'Số liệu' };
  function veDSCot() {
    var cat = DS_KQ.cat, tu = cotTuDong(cat).dyn, rieng = S.chuThe === 'doituong' ? 'N' : 'C', thuTu = [], h = '';
    cat.forEach(function (c) { if (thuTu.indexOf(c.n) < 0) thuTu.push(c.n); });
    thuTu.forEach(function (n) {
      h += '<div class="tcth-pick__g">' + esc(n === rieng ? 'Thông tin ' + tenCT() : TEN_NHOM_COT[n]) + '</div>';
      cat.forEach(function (c, j) {
        if (c.n !== n) return;
        h += '<label class="chk"><input type="checkbox" value="' + esc(c.k) + '"' + (j === 0 || tamCot.indexOf(c.k) >= 0 ? ' checked' : '') + (j === 0 ? ' disabled' : '') + '>' +
          esc(c.lb) + (j === 0 ? ' <span class="v32-pick__k">· luôn hiện</span>' : tu.indexOf(c.k) >= 0 ? ' <span class="v32-pick__k">· theo điều kiện</span>' : '') + '</label>';
      });
    });
    $('#dc_mdCotList').innerHTML = h;
    veGoiCot();
  }
  function veGoiCot() {
    $('#dc_mdCotTip').innerHTML = tamTuDong
      ? 'Đang để <b>tự động</b>: cột mặc định, cộng cột của điều kiện đang đặt. Tích, bỏ tích một cột là chuyển sang chọn tay.'
      : 'Đang <b>chọn tay</b>: giữ đúng các cột đã tích cho “' + esc(tenCT()) + '”. Bấm “Về mặc định” để quay lại tự động.';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lq]');
    if (b) { var dd = b.closest('.v32-dd'); dongMenu(dd); dd.classList.toggle('is-open'); return; }
    dongMenu(null);
    if (e.target.closest('#dc_btnCot')) {
      if (!DS_KQ.cat.length) return;
      tamCot = DS_KQ.cot.map(function (c) { return c.k; }); tamTuDong = DS_KQ.tuDong;
      veDSCot(); $('#dc_mdCot').classList.add('show'); return;
    }
    if (e.target.closest('#dc_mdCotX') || e.target === $('#dc_mdCot')) { $('#dc_mdCot').classList.remove('show'); return; }
    if (e.target.closest('#dc_mdCotReset')) { tamCot = cotTuDong(DS_KQ.cat).chon; tamTuDong = true; veDSCot(); return; }
    if (e.target.closest('#dc_mdCotOk')) {
      if (tamTuDong) delete S.cot[khoaCot()];
      else S.cot[khoaCot()] = DS_KQ.cat.filter(function (c, j) { return j === 0 || tamCot.indexOf(c.k) >= 0; }).map(function (c) { return c.k; });
      $('#dc_mdCot').classList.remove('show'); ve();
      DS.toast(tamTuDong ? 'Đã về cột mặc định' : 'Đã áp dụng ' + (S.cot[khoaCot()] || []).length + ' cột');
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'dc_selTrang') { S.moiTrang = +el.value; S.trang = 1; ve(); return; }
    if (el.closest && el.closest('#dc_mdCotList')) {
      if (el.checked) { if (tamCot.indexOf(el.value) < 0) tamCot.push(el.value); }
      else tamCot = tamCot.filter(function (x) { return x !== el.value; });
      tamTuDong = false; veGoiCot();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    dongMenu(null);
    if ($('#dc_mdCot').classList.contains('show')) $('#dc_mdCot').classList.remove('show');
  });

  function khoiDong() {
    ve();
    var q = $('#dc_dlQuyMo'), kin = 0;
    for (var i = 0; i < SO_VU; i++) if (VU.kin[i]) kin++;
    if (q) q.textContent = so(SO_VU) + ' vụ việc, vụ án · ' + so(NG.ma.length) + ' đối tượng · ' + so(DM.canBo.length) + ' cán bộ · ' + so(DM.cayDV.length) + ' đơn vị · ' +
      so(VB.so.length) + ' văn bản tố tụng · ' + so(KN.ma.length) + ' khiếu nại, tố cáo · ' + so(TN.so.length) + ' quyết định truy nã · ' + so(TT.so.length) + ' trường hợp truy tìm · ' +
      so(TK.so.length) + ' tài khoản nghi vấn; ' + so(kin) + ' vụ là hồ sơ khép kín, bị loại khỏi mọi phép đếm ở mọi chiều.';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoiDong); else khoiDong();

  var CAU_HOI_DC = [
    { lb: 'Vụ án quá hạn PC01', cau: 'vụ án quá hạn do PC01 Hà Nội thụ lý' },
    { lb: 'Vụ việc sắp đến hạn', cau: 'vụ việc tiếp nhận 7 ngày qua sắp đến hạn' },
    { lb: 'Cán bộ thụ lý giết người', cau: 'cán bộ phụ trách các vụ án liên quan đến giết người' },
    { lb: 'Đơn vị thụ lý ma túy', cau: 'đơn vị nào thụ lý vụ ma túy năm 2026' },
    { lb: 'Án ma túy có khám xét', cau: 'vụ án ma túy có lệnh khám xét năm 2026' },
    { lb: 'Truy nã ma túy chưa bắt', cau: 'truy nã chưa bắt được về ma túy' }
  ];
  function demTheoCau(cau) {
    var oldCT = S.chuThe, oldDK = S.dk;
    var kq = hieu(cau, 'doituong');
    S.chuThe = kq.chuThe; S.dk = kq.dk;
    tinhLai();
    var n = demKQ(KQ.R);
    S.chuThe = oldCT; S.dk = oldDK;
    tinhLai();
    return n;
  }
  function veCauHoiDC() {
    var box = document.getElementById('boxHoi');
    if (!box) return;
    box.innerHTML = CAU_HOI_DC.map(function (h, i) {
      var n = demTheoCau(h.cau);
      return '<button class="seg__b" type="button" data-dc-hoi="' + i + '" title="' + esc(h.cau) + '">' +
        esc(h.lb) + ' <span class="chip">' + so(n) + '</span></button>';
    }).join('');
    box.querySelectorAll('[data-dc-hoi]').forEach(function (b) {
      b.addEventListener('click', function () {
        var h = CAU_HOI_DC[+b.getAttribute('data-dc-hoi')];
        datCau(h.cau);
        timCau(h.cau);
        var kqEl = $('#dc_cardKQ');
        if (kqEl) kqEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* cửa cho bộ kiểm thử */
  window.__NL = {
    S: S, hieu: hieu, timCau: timCau, CT: CT,
    ve: ve, veCauHoiDC: veCauHoiDC, capNhat: capNhat, dkCua: dkCua, dkMoi: dkMoi, TC_ID: TC_ID, KQ: KQ, dsKQ: function () { return DS_KQ; },
    tomTat: function (cau) {
      var k = hieu(cau), r = { chuThe: k.chuThe, chuaHieu: k.chuaHieu, y: {} };
      k.dk.forEach(function (d) { r.y[d.id] = { chon: d.chon.slice(), tu: d.tu, den: d.den, chu: d.chu, loaiTru: d.loaiTru }; });
      return r;
    },
    dem: function () { tinhLai(); return demKQ(KQ.R); },
    /* các phép đếm ĐỘC LẬP, đọc thẳng dữ liệu gốc, không qua đường ống – dùng để đối chiếu */
    docLap: {
      viDuDoiTuong: function () {
        var ng = {}, t1 = D.soNgay(1, 1, 2026), t2 = D.soNgay(30, 6, 2026);
        for (var i = 0; i < N; i++) {
          var p = L.ng[i], v = L.vu[i], a = D.tuoiNay[p];
          if (VU.kin[v] || a < 18 || a > 30) continue;
          if (DM.cayDB[NG.tt[p]].cha !== 0) continue;
          if (VU.dv[v] !== 3 && DM.cayDV[VU.dv[v]].cha !== 3) continue;
          if (VU.toi[v] !== 5 || VU.td[v] !== 5) continue;
          if (VU.khoiTo[v] < t1 || VU.khoiTo[v] > t2) continue;
          ng[p] = 1;
        }
        return Object.keys(ng).length;
      },
      canBoVuAnGietNguoi: function () { var c = {}, n = 0; for (var v = 0; v < SO_VU; v++) if (!VU.kin[v] && VU.toi[v] === 0 && VU.khoiTo[v] >= 0) { c[VU.cb[v]] = 1; n++; } return [Object.keys(c).length, n]; },
      donViVuMaTuy2026: function () { var c = {}; for (var v = 0; v < SO_VU; v++) if (!VU.kin[v] && VU.toi[v] >= 7 && VU.toi[v] <= 9 && VU.tiepNhan[v] >= D.soNgay(1, 1, 2026) && VU.tiepNhan[v] <= D.soNgay(31, 12, 2026)) c[VU.dv[v]] = 1; return Object.keys(c).length; },
      lenhKhamXetVuLuaDao: function () { var n = 0; for (var r = 0; r < VB.so.length; r++) if (VB.loai[r] === 4 && !VU.kin[VB.vu[r]] && VU.toi[VB.vu[r]] === 5) n++; return n; },
      vuAnCoLenhKhamXet: function () { var c = {}; for (var r = 0; r < VB.so.length; r++) if (VB.loai[r] === 4 && !VU.kin[VB.vu[r]] && VU.khoiTo[VB.vu[r]] >= 0) c[VB.vu[r]] = 1; return Object.keys(c).length; },
      truyNaChuaBatMaTuy: function () { var n = 0; for (var r = 0; r < TN.so.length; r++) if (TN.tt[r] === 0 && !VU.kin[TN.vu[r]] && VU.toi[TN.vu[r]] >= 7 && VU.toi[TN.vu[r]] <= 9) n++; return n; },
      taiKhoanVietcombank: function () { var n = 0; for (var r = 0; r < TK.so.length; r++) if (TK.nganHang[r] === 0 && !VU.kin[TK.vu[r]]) n++; return n; },
      toCaoChuaXong: function () { var n = 0; for (var r = 0; r < KN.ma.length; r++) if (KN.phanLoai[r] === 1 && KN.tt[r] <= 2 && !VU.kin[KN.vu[r]]) n++; return n; },
      truyTimNguoiMatTich: function () { var n = 0; for (var r = 0; r < TT.so.length; r++) if (TT.doiTuong[r] === 1 && !VU.kin[TT.vu[r]]) n++; return n; },
      vanBanKin: function () { var n = 0; for (var r = 0; r < VB.so.length; r++) if (VU.kin[VB.vu[r]]) n++; return [n, VB.so.length]; }
    }
  };
})();
