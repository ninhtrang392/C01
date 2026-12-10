/* B-284 – Tra cứu tổng hợp (bản mẫu). Dữ liệu GIẢ, chạy hoàn toàn trong trình duyệt.
   Từ vựng trường/cột giữ nguyên theo static DTHS_Static + SRS v2 (xem README.md). */
(function () {
  'use strict';
  var D = window.DU_LIEU, DM = D.danhMuc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fold(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD')
      .replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  }
  /* Số hóa ngày để so sánh. Nhận cả 'dd/mm/yyyy' (dữ liệu) lẫn 'yyyy-mm-dd' (ô <input type=date>). */
  function dnum(s) {
    if (!s) return 0;
    if (s.indexOf('/') >= 0) {
      var p = s.split('/');
      return (+p[2]) * 10000 + (+p[1]) * 100 + (+p[0]);
    }
    if (s.indexOf('-') >= 0) {
      var q = s.split('-');
      return (+q[0]) * 10000 + (+q[1]) * 100 + (+q[2]);
    }
    return 0;
  }
  function ic(n, c) { return window.DS ? DS.ic(n, c) : ''; }
  function so(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  var DVMAP = {}; D.donVi.forEach(function (d) { DVMAP[d.ma] = d; });
  var DV_CHON = D.donVi.filter(function (d) { return d.cap !== 'bo'; });

  /* ================================================================ 1. ĐỊNH NGHĨA 8 NHÓM */
  function f(k, lb, t, dm, extra) {
    var o = { k: k, lb: lb, t: t || 'text', dm: dm || null };
    if (extra) for (var x in extra) o[x] = extra[x];
    return o;
  }
  function c(k, lb, kieu) { return { k: k, lb: lb, kieu: kieu || 'text' }; }
  /* Một nhóm ô lọc: có tên nhóm và đường kẻ ngăn với nhóm trên. */
  function g(ten, o) { return { nhom: ten, o: o }; }
  /* Cặp Tỉnh/TP – Phường/Xã của một loại địa chỉ. */
  function diaChi(khoaTinh, khoaXa, nhanTinh, nhanXa) {
    return [f(khoaTinh, nhanTinh, 'sel', DM.tinh),
            f(khoaXa, nhanXa, 'sel', [], { theoTinhChon: khoaTinh })];
  }
  /* Bốn ô pháp lý LUÔN đứng chung một dòng ở mọi tab (yêu cầu người dùng 15/11/2026). */
  function phapLy(nhanToiDanh) {
    return [f('boLuat', 'Bộ luật Hình sự', 'sel', DM.boLuat),
            f('toiDanh', nhanToiDanh, 'msel', DM.toiDanh, { theoBoLuat: true, rong: true }),
            f('khoan', 'Khoản', 'sel', DM.khoan, { theoToiDanh: true }),
            f('mucDo', 'Mức độ nghiêm trọng', 'sel', DM.mucDo, { suyRa: true })];
  }

  var DV_OPT = DV_CHON.map(function (d) { return { v: d.ma, t: d.ten }; });
  var CB_OPT = D.canBo.map(function (x) { return { v: x.hoTen, t: x.hoTen + ' – ' + x.maCanBo }; });
  var DOI_OPT = ['Đội 1', 'Đội 2', 'Đội 3'].map(function (x) { return { v: x, t: x }; });
  var COT_HAN = c('hanChu', 'Hạn xử lý', 'due');

  var LOAI = {
    /* Thứ tự ô lọc: định danh → thời gian → địa bàn → phân loại pháp lý
       (chuyên đề → bộ luật → điều → khoản → mức độ) → tổ chức thụ lý → trạng thái → dấu hiệu. */
    doituong: {
      nhan: 'Đối tượng', ic: 'user', maK: 'maDoiTuong',
      tim: ['hoTen', 'cccd', 'maHoSo'],
      loc: [
        g('Định danh', [
          f('hoTen', 'Họ tên', 'text'),
          f('cccd', 'Số CCCD/CMND', 'text'),
          f('hoChieu', 'Hộ chiếu', 'text'),
          f('gioiTinh', 'Giới tính', 'sel', ['Nam', 'Nữ'])
        ]),
        g('Nhân thân', [
          f('ngaySinh_tu', 'Ngày sinh từ', 'dtu', null, { tren: 'ngaySinh' }),
          f('ngaySinh_den', 'Đến ngày', 'dden', null, { tren: 'ngaySinh' }),
          f('quocTich', 'Quốc tịch', 'sel', DM.quocTich),
          f('danToc', 'Dân tộc', 'sel', DM.danToc)
        ]),
        /* Hai khoảng tuổi khác nhau, không được trộn làm một: tuổi hiện tại dùng để tìm người,
           còn tuổi KHI THỰC HIỆN HÀNH VI mới là căn cứ xét tuổi chịu trách nhiệm hình sự
           (Đ12 BLHS) và xử lý người chưa thành niên (Chương XXVIII BLTTHS). */
        g('Độ tuổi', [
          f('doTuoiTu', 'Độ tuổi hiện tại từ', 'num', null, { tren: 'doTuoi', huong: 'tu' }),
          f('doTuoiDen', 'Đến', 'num', null, { tren: 'doTuoi', huong: 'den' }),
          f('doTuoiHvTu', 'Tuổi khi thực hiện hành vi từ', 'num', null,
            { tren: 'doTuoiHanhVi', huong: 'tu' }),
          f('doTuoiHvDen', 'Đến', 'num', null, { tren: 'doTuoiHanhVi', huong: 'den' })
        ]),
        g('Nơi cư trú', [
          f('loaiDiaChi', 'Loại địa chỉ', 'sel', [
            { v: 'queQuan', t: 'Quê quán' },
            { v: 'thuongTru', t: 'Thường trú' },
            { v: 'noiO', t: 'Nơi ở hiện tại' },
            { v: 'tamTru', t: 'Tạm trú' }
          ]),
          f('cuTruTinh', 'Tỉnh/TP', 'sel', DM.tinh, {
            diaChiGop: {
              loaiKey: 'loaiDiaChi',
              map: { queQuan: 'queQuan', thuongTru: 'thuongTruTinh', noiO: 'noiOTinh', tamTru: 'tamTruTinh' }
            }
          }),
          f('cuTruXa', 'Phường/Xã', 'sel', [], {
            theoTinhChon: 'cuTruTinh',
            diaChiGop: {
              loaiKey: 'loaiDiaChi',
              map: { queQuan: 'queQuanXa', thuongTru: 'thuongTruXa', noiO: 'noiOXa', tamTru: 'tamTruXa' }
            }
          }),
          f('maDiaDiem', 'Mã định danh địa điểm', 'text', null,
             { tren: ['maQueQuan', 'maThuongTru', 'maNoiO', 'maTamTru'] })
        ]),
        g('Tội danh', phapLy('Tội danh (điều)').concat([
          f('chuyenDe', 'Chuyên đề', 'sel', DM.chuyenDe)
        ])),
        g('Ngăn chặn, cưỡng chế', [
          f('bpnc', 'Biện pháp ngăn chặn hiện tại', 'msel', DM.bpnc),
          f('trangThaiPheChuan', 'Trạng thái phê chuẩn của VKS', 'msel', DM.pheChuan),
          f('noiTamGiam', 'Nơi tạm giam, tạm giữ', 'sel', [], { theoTinh: true }),
          f('bpcc', 'Biện pháp cưỡng chế', 'sel', DM.bpcc),
          f('trangThaiTruyNa', 'Trạng thái truy nã', 'sel', DM.truyNa),
          f('hanNhom', 'Tình trạng thời hạn ngăn chặn', 'sel', DM.han)
        ]),
        g('Hồ sơ thụ lý', [
          f('maHoSo', 'Mã vụ việc/vụ án', 'text'),
          f('donVi', 'Đơn vị thụ lý', 'sel', DV_OPT)
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('hoTen', 'Họ và tên', 'link'), c('cccd', 'CMND/CCCD'),
        c('hoChieu', 'Hộ chiếu'), c('ngaySinh', 'Ngày sinh'), c('doTuoi', 'Độ tuổi hiện tại'),
        c('doTuoiHanhVi', 'Tuổi khi thực hiện hành vi'), c('gioiTinh', 'Giới tính'),
        c('quocTich', 'Quốc tịch'), c('danToc', 'Dân tộc'), c('thuongTru', 'Thường trú', 'wrap'), c('maThuongTru', 'Mã định danh thường trú'),
        c('noiOHienTai', 'Nơi ở hiện tại', 'wrap'), c('chuyenDe', 'Chuyên đề', 'wrap'),
        c('boLuat', 'Bộ luật Hình sự', 'wrap'), c('toiDanh', 'Tội danh', 'wrap'),
        c('khoan', 'Khoản'), c('bpnc', 'BPNC hiện tại', 'wrap'),
        c('noiTamGiam', 'Nơi tạm giam, tạm giữ', 'wrap'),
        c('trangThaiPheChuan', 'Trạng thái phê chuẩn của VKS', 'wrap'),
        c('bpcc', 'Biện pháp cưỡng chế', 'wrap'), c('trangThaiTruyNa', 'Trạng thái truy nã'),
        c('maHoSo', 'Mã vụ việc/vụ án'), c('donViNgan', 'Đơn vị thụ lý', 'wrap'), COT_HAN],
      macDinh: ['stt', 'hoTen', 'cccd', 'ngaySinh', 'bpnc', 'bpcc', 'toiDanh', 'khoan', 'trangThaiTruyNa'],
      facet: [{ k: 'bpnc', lb: 'Biện pháp ngăn chặn' }, { k: 'trangThaiPheChuan', lb: 'Phê chuẩn của VKS' },
        { k: 'chuyenDe', lb: 'Chuyên đề' }, { k: 'trangThaiTruyNa', lb: 'Trạng thái truy nã' }]
    },

    vuviec: {
      nhan: 'Vụ việc', ic: 'clipboard', maK: 'ma',
      tim: ['ma', 'ten', 'canBo', 'tenDonVi'],
      loc: [
        g('Thông tin chung', [
          f('ma', 'Mã vụ việc', 'text'),
          f('ten', 'Tên vụ việc', 'text', null, { rong: true }),
          f('nguonTin', 'Nguồn tin', 'sel', DM.nguonTin)
        ]),
        g('Thời gian', [
          f('tn_tu', 'Tiếp nhận từ ngày', 'dtu', null, { tren: 'ngayTiepNhan' }),
          f('tn_den', 'Đến ngày', 'dden', null, { tren: 'ngayTiepNhan' }),
          f('xr_tu', 'Xảy ra từ ngày', 'dtu', null, { tren: 'ngayXayRa' }),
          f('xr_den', 'Đến ngày', 'dden', null, { tren: 'ngayXayRa' })
        ]),
        g('Địa điểm xảy ra', [].concat(
          diaChi('diaDiem', 'diaDiemXa', 'Tỉnh/TP', 'Phường/Xã'),
          [f('maDiaDiem', 'Mã định danh địa điểm', 'text')]
        )),
        g('Tội danh', phapLy('Hành vi phạm vào điều trong BLHS').concat([
          f('chuyenDe', 'Chuyên đề', 'sel', DM.chuyenDe)
        ])),
        g('Đơn vị thụ lý', [
          f('donVi', 'Đơn vị thụ lý', 'sel', DV_OPT),
          f('doi', 'Đội', 'sel', DOI_OPT),
          f('canBo', 'Cán bộ thụ lý', 'sel', CB_OPT)
        ]),
        g('Trạng thái', [
          f('giaiDoan', 'Giai đoạn giải quyết', 'sel', DM.giaiDoanVV),
          f('trangThai', 'Trạng thái', 'sel', DM.trangThaiVV),
          f('dangKyHoSo', 'Đăng ký hồ sơ nghiệp vụ', 'sel', DM.dangKy),
          f('hanNhom', 'Tình trạng thời hạn', 'sel', DM.han)
        ]),
        g('Dấu hiệu', [
          f('duLuan', 'Được dư luận xã hội quan tâm', 'chk'),
          f('bcdTW', 'Ban chỉ đạo Trung ương', 'chk'),
          f('bcdTinh', 'Ban chỉ đạo Tỉnh, Thành phố', 'chk'),
          f('bangNhom', 'Hoạt động có băng nhóm', 'chk'),
          f('yeuToNN', 'Có yếu tố nước ngoài', 'chk'),
          f('khongGianMang', 'Trên không gian mạng', 'chk'),
          f('tinDungDen', 'Tín dụng đen', 'chk')
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('ma', 'Mã vụ việc/vụ án', 'link'), c('ten', 'Tên vụ việc', 'main'),
        c('ngayTiepNhan', 'Ngày tiếp nhận'), c('ngayXayRa', 'Ngày xảy ra'),
        c('diaDiem', 'Địa điểm xảy ra'), c('diaDiemXa', 'Phường/Xã xảy ra', 'wrap'),
        c('maDiaDiem', 'Mã định danh địa điểm'), c('chuyenDe', 'Chuyên đề', 'wrap'),
        c('donViNgan', 'Đơn vị thụ lý', 'wrap'), c('doi', 'Đội'),
        c('canBo', 'Cán bộ thụ lý', 'wrap'), c('giaiDoan', 'Giai đoạn', 'wrap'),
        c('mucDo', 'Mức độ nghiêm trọng', 'wrap'), c('toiDanh', 'Tội danh', 'wrap'),
        c('khoan', 'Khoản'), c('nguonTin', 'Nguồn tin', 'wrap'),
        c('trangThai', 'Trạng thái', 'wrap'), c('dangKyHoSo', 'Đăng ký hồ sơ'),
        c('soVanBan', 'Số văn bản'), COT_HAN],
      macDinh: ['stt', 'ma', 'ten', 'ngayTiepNhan', 'donViNgan', 'canBo', 'giaiDoan', 'trangThai', 'hanChu'],
      facet: [{ k: 'hanNhom', lb: 'Tình trạng thời hạn' }, { k: 'giaiDoan', lb: 'Giai đoạn giải quyết' },
        { k: 'chuyenDe', lb: 'Chuyên đề' }, { k: 'mucDo', lb: 'Mức độ nghiêm trọng' }]
    },

    vuan: {
      nhan: 'Vụ án', ic: 'file', maK: 'ma',
      tim: ['ma', 'ten', 'canBo', 'tenDonVi'],
      loc: [
        g('Thông tin chung', [
          f('ma', 'Mã vụ án', 'text'),
          f('ten', 'Tên vụ án', 'text', null, { rong: true }),
          f('nguonKhoiTo', 'Nguồn khởi tố', 'sel', DM.nguonKhoiTo)
        ]),
        g('Thời gian', [
          f('kt_tu', 'Khởi tố từ ngày', 'dtu', null, { tren: 'ngayKhoiTo' }),
          f('kt_den', 'Đến ngày', 'dden', null, { tren: 'ngayKhoiTo' }),
          f('tn_tu', 'Tiếp nhận từ ngày', 'dtu', null, { tren: 'ngayTiepNhan' }),
          f('tn_den', 'Đến ngày', 'dden', null, { tren: 'ngayTiepNhan' }),
          f('xr_tu', 'Xảy ra từ ngày', 'dtu', null, { tren: 'ngayXayRa' }),
          f('xr_den', 'Đến ngày', 'dden', null, { tren: 'ngayXayRa' })
        ]),
        g('Địa điểm xảy ra', [].concat(
          diaChi('diaDiem', 'diaDiemXa', 'Tỉnh/TP', 'Phường/Xã'),
          [f('maDiaDiem', 'Mã định danh địa điểm', 'text')]
        )),
        g('Tội danh', phapLy('Tội danh quy định trong BLHS').concat([
          f('chuyenDe', 'Chuyên đề', 'sel', DM.chuyenDe)
        ])),
        g('Đơn vị thụ lý', [
          f('donVi', 'Đơn vị thụ lý', 'sel', DV_OPT),
          f('doi', 'Đội', 'sel', DOI_OPT),
          f('canBo', 'Cán bộ thụ lý', 'sel', CB_OPT)
        ]),
        g('Trạng thái', [
          f('trangThai', 'Trạng thái điều tra', 'sel', DM.trangThaiVA),
          f('dangKyHoSo', 'Đăng ký hồ sơ nghiệp vụ', 'sel', DM.dangKy),
          f('hanNhom', 'Tình trạng thời hạn', 'sel', DM.han)
        ]),
        g('Dấu hiệu', [
          f('duLuan', 'Được dư luận xã hội quan tâm', 'chk'),
          f('bcdTW', 'Ban chỉ đạo Trung ương', 'chk'),
          f('bcdTinh', 'Ban chỉ đạo Tỉnh, Thành phố', 'chk'),
          f('bangNhom', 'Hoạt động có băng nhóm', 'chk'),
          f('yeuToNN', 'Có yếu tố nước ngoài', 'chk'),
          f('khongGianMang', 'Trên không gian mạng', 'chk'),
          f('tinDungDen', 'Tín dụng đen', 'chk')
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('ma', 'Mã vụ việc/vụ án', 'link'), c('ten', 'Tên vụ án', 'main'),
        c('ngayKhoiTo', 'Ngày khởi tố'), c('ngayTiepNhan', 'Ngày tiếp nhận'),
        c('ngayXayRa', 'Ngày xảy ra'), c('diaDiem', 'Địa điểm xảy ra'), c('diaDiemXa', 'Phường/Xã xảy ra', 'wrap'),
        c('maDiaDiem', 'Mã định danh địa điểm'),
        c('chuyenDe', 'Chuyên đề', 'wrap'), c('donViNgan', 'Đơn vị thụ lý', 'wrap'),
        c('doi', 'Đội'), c('canBo', 'Cán bộ thụ lý', 'wrap'), c('soBiCan', 'Số bị can'),
        c('mucDo', 'Mức độ nghiêm trọng', 'wrap'), c('toiDanh', 'Tội danh', 'wrap'),
        c('khoan', 'Khoản'), c('nguonKhoiTo', 'Nguồn khởi tố', 'wrap'),
        c('trangThai', 'Trạng thái điều tra', 'wrap'),
        c('tiepNoiTinBao', 'Tiếp nối tin báo', 'wrap'),
        c('dangKyHoSo', 'Đăng ký hồ sơ'), c('soVanBan', 'Số văn bản'), COT_HAN],
      macDinh: ['stt', 'ma', 'ten', 'ngayKhoiTo', 'donViNgan', 'canBo', 'trangThai', 'dangKyHoSo', 'hanChu'],
      facet: [{ k: 'hanNhom', lb: 'Tình trạng thời hạn' }, { k: 'trangThai', lb: 'Trạng thái điều tra' },
        { k: 'chuyenDe', lb: 'Chuyên đề' }, { k: 'mucDo', lb: 'Mức độ nghiêm trọng' }]
    },

    vanban: {
      nhan: 'Văn bản tố tụng', ic: 'file', maK: 'maVanBan',
      tim: ['soVanBan', 'tenVanBan', 'maHoSo', 'nguoiKy'],
      loc: [
        g('Văn bản', [
          f('loai', 'Loại văn bản tố tụng', 'sel', DM.loaiVB),
          f('soVanBan', 'Số văn bản tố tụng liên quan', 'text'),
          f('bh_tu', 'Ban hành từ ngày', 'dtu', null, { tren: 'ngayVanBan' }),
          f('bh_den', 'Đến ngày', 'dden', null, { tren: 'ngayVanBan' })
        ]),
        g('Ban hành, hồ sơ', [
          f('donVi', 'Đơn vị ban hành văn bản', 'sel', DV_OPT),
          f('trangThaiHieuLuc', 'Trạng thái hiệu lực văn bản', 'sel', DM.hieuLuc),
          f('trangThaiCapSo', 'Trạng thái cấp số', 'sel', DM.capSo),
          f('maHoSo', 'Mã vụ việc/vụ án', 'text')
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('maHoSo', 'Mã vụ việc/vụ án', 'link'), c('tenHoSo', 'Tên vụ', 'wrap'),
        c('soVanBan', 'Số văn bản'), c('tenVanBan', 'Tên văn bản', 'main'), c('loai', 'Loại văn bản', 'wrap'),
        c('ngayVanBan', 'Ngày văn bản'), c('nguoiKy', 'Người ký'),
        c('donViNgan', 'Đơn vị ban hành', 'wrap'), c('trangThaiHieuLuc', 'Trạng thái hiệu lực', 'wrap'),
        c('trangThaiCapSo', 'Trạng thái cấp số')],
      macDinh: ['stt', 'maHoSo', 'soVanBan', 'tenVanBan', 'ngayVanBan', 'nguoiKy', 'donViNgan', 'trangThaiHieuLuc'],
      facet: [{ k: 'loai', lb: 'Loại văn bản' }, { k: 'trangThaiHieuLuc', lb: 'Trạng thái hiệu lực' },
        { k: 'trangThaiCapSo', lb: 'Trạng thái cấp số' }, { k: 'donViNgan', lb: 'Đơn vị ban hành' }]
    },

    kntc: {
      nhan: 'Khiếu nại, tố cáo', ic: 'send', maK: 'maKNTC',
      tim: ['maKNTC', 'tenVu', 'maHoSo'],
      loc: [
        g('Tiếp nhận', [
          f('donVi', 'Đơn vị tiếp nhận', 'sel', DV_OPT),
          f('tn_tu', 'Từ ngày tiếp nhận', 'dtu', null, { tren: 'ngayTiepNhan' }),
          f('tn_den', 'Đến ngày tiếp nhận', 'dden', null, { tren: 'ngayTiepNhan' }),
          f('hinhThuc', 'Hình thức tiếp nhận', 'sel', DM.hinhThucKN)
        ]),
        g('Nội dung đơn', [
          f('maKNTC', 'Mã số vụ KNTC', 'text'),
          f('tenHoSo', 'Tên vụ việc, vụ án', 'text', null, { rong: true }),
          f('phanLoai', 'Phân loại', 'sel', DM.phanLoaiKN)
        ]),
        g('Trạng thái, hồ sơ', [
          f('trangThai', 'Trạng thái', 'sel', DM.trangThaiKN),
          f('maHoSo', 'Mã vụ việc/vụ án', 'text')
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('maKNTC', 'Mã số khiếu nại, tố cáo', 'link'),
        c('ngayTiepNhan', 'Ngày tiếp nhận'), c('tenVu', 'Tên vụ khiếu nại, tố cáo', 'main'),
        c('phanLoai', 'Phân loại'), c('hinhThuc', 'Hình thức tiếp nhận', 'wrap'),
        c('ngayDeDon', 'Ngày đề đơn'), c('donViNgan', 'Đơn vị tiếp nhận', 'wrap'),
        c('maHoSo', 'Mã vụ việc, vụ án', 'ma'),
        c('tenHoSo', 'Tên vụ việc, vụ án', 'wrap'),
        c('trangThai', 'Trạng thái'), COT_HAN],
      macDinh: ['stt', 'maKNTC', 'ngayTiepNhan', 'tenVu', 'phanLoai',
        'maHoSo', 'tenHoSo', 'trangThai'],
      facet: [{ k: 'trangThai', lb: 'Trạng thái' }, { k: 'phanLoai', lb: 'Phân loại' },
        { k: 'hinhThuc', lb: 'Hình thức tiếp nhận' }, { k: 'donViNgan', lb: 'Đơn vị tiếp nhận' }]
    },

    truyna: {
      nhan: 'Truy nã', ic: 'scan', maK: 'soQD',
      tim: ['hoTen', 'soQD', 'cccd', 'maHoSo'],
      loc: [
        g('Quyết định truy nã', [
          f('soQD', 'Số quyết định', 'text'),
          f('qd_tu', 'Ngày ra QĐ từ ngày', 'dtu', null, { tren: 'ngayQD' }),
          f('qd_den', 'Đến ngày', 'dden', null, { tren: 'ngayQD' }),
          f('donVi', 'Đơn vị ra quyết định', 'sel', DV_OPT)
        ]),
        g('Đối tượng truy nã', [
          f('hoTen', 'Họ tên đối tượng', 'text'),
          f('cccd', 'Số CCCD/CMND', 'text'),
          f('doTuoiTu', 'Độ tuổi từ', 'num', null, { tren: 'doTuoi', huong: 'tu' }),
          f('doTuoiDen', 'Độ tuổi đến', 'num', null, { tren: 'doTuoi', huong: 'den' })
        ]),
        g('Nơi đăng ký thường trú', [].concat(
          diaChi('thuongTruTinh', 'thuongTruXa', 'Tỉnh/TP', 'Phường/Xã'),
          [f('maThuongTru', 'Mã định danh địa điểm', 'text')]
        )),
        g('Tội danh', phapLy('Tội danh')),
        g('Phân loại truy nã', [
          f('loaiTruyNa', 'Loại truy nã', 'sel', DM.loaiTN),
          f('phamVi', 'Phạm vi truy nã', 'sel', DM.phamViTN),
          f('linhVuc', 'Lĩnh vực (hệ loại)', 'sel', DM.linhVucTN),
          f('giaiDoan', 'Giai đoạn', 'sel', DM.giaiDoanTN)
        ]),
        g('Trạng thái, hồ sơ', [
          f('trangThai', 'Trạng thái', 'sel', DM.trangThaiTN),
          f('maHoSo', 'Mã vụ việc/vụ án', 'text'),
          f('quaMotNam', 'Chưa bắt trên 1 năm', 'chk')
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('soQD', 'Số QĐ', 'link'), c('ngayQD', 'Ngày ra QĐ'),
        c('hoTen', 'Họ và tên đối tượng', 'main'), c('ngaySinh', 'Ngày sinh'), c('doTuoi', 'Độ tuổi'),
        c('cccd', 'Số CCCD/CMND/Hộ chiếu'), c('hoTenBo', 'Họ tên bố'), c('hoTenMe', 'Họ tên mẹ'),
        c('thuongTru', 'Địa chỉ thường trú', 'wrap'), c('soQDKhoiToBiCan', 'Số QĐ khởi tố bị can'),
        c('boLuat', 'Bộ luật Hình sự', 'wrap'), c('toiDanh', 'Tội danh', 'wrap'), c('khoan', 'Khoản'),
        c('ngayTron', 'Ngày trốn'), c('choOTruocKhiTron', 'Chỗ ở trước khi trốn', 'wrap'),
        c('giaiDoan', 'Giai đoạn'), c('phamVi', 'Phạm vi truy nã'),
        c('loaiTruyNa', 'Loại truy nã', 'wrap'), c('linhVuc', 'Lĩnh vực (hệ loại)'),
        c('donViNgan', 'Đơn vị', 'wrap'), c('ngayDangANTV', 'Ngày đăng ANTV'),
        c('ngayBat', 'Ngày bắt'), c('lucLuongBat', 'Lực lượng bắt'),
        c('maHoSo', 'Mã vụ việc/vụ án'), c('trangThai', 'Trạng thái')],
      macDinh: ['stt', 'soQD', 'ngayQD', 'hoTen', 'cccd', 'toiDanh', 'ngayTron', 'phamVi', 'trangThai'],
      facet: [{ k: 'trangThai', lb: 'Trạng thái' }, { k: 'loaiTruyNa', lb: 'Loại truy nã' },
        { k: 'phamVi', lb: 'Phạm vi truy nã' }, { k: 'giaiDoan', lb: 'Giai đoạn' }]
    },

    truytim: {
      nhan: 'Truy tìm', ic: 'globe', maK: 'soQD',
      tim: ['hoTen', 'soQD', 'maHoSo'],
      loc: [
        g('Quyết định truy tìm', [
          f('soQD', 'Số quyết định', 'text'),
          f('qd_tu', 'Ngày ra QĐ từ ngày', 'dtu', null, { tren: 'ngayQD' }),
          f('qd_den', 'Đến ngày', 'dden', null, { tren: 'ngayQD' }),
          f('donVi', 'Đơn vị ra quyết định', 'sel', DV_OPT),
          f('nh_tu', 'Ngày nhập QĐ từ ngày', 'dtu', null, { tren: 'ngayNhapQD' }),
          f('nh_den', 'Đến ngày', 'dden', null, { tren: 'ngayNhapQD' })
        ]),
        g('Đối tượng truy tìm', [
          f('hoTen', 'Họ tên / tên gọi', 'text'),
          f('doiTuong', 'Đối tượng truy tìm', 'sel', DM.doiTuongTT),
          f('deNghi', 'Truy tìm theo đề nghị', 'text', null, { rong: true })
        ]),
        g('Phân loại, trạng thái', [
          f('linhVuc', 'Lĩnh vực', 'sel', DM.linhVucTN),
          f('phanLoai', 'Phân loại', 'sel', ['Trong nước', 'Quốc tế']),
          f('trangThai', 'Trạng thái', 'sel', DM.trangThaiTT),
          f('maHoSo', 'Mã vụ việc/vụ án', 'text')
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('soQD', 'Số QĐ', 'link'), c('ngayQD', 'Ngày ra QĐ'),
        c('ngayNhapQD', 'Ngày nhập QĐ'), c('hoTen', 'Họ tên / tên gọi', 'main'),
        c('doiTuong', 'Đối tượng', 'wrap'), c('deNghi', 'Đề nghị'), c('linhVuc', 'Lĩnh vực'),
        c('phanLoai', 'Phân loại'), c('donViNgan', 'Đơn vị ra quyết định', 'wrap'),
        c('maHoSo', 'Mã vụ việc/vụ án'), c('trangThai', 'Trạng thái')],
      macDinh: ['stt', 'soQD', 'ngayQD', 'hoTen', 'doiTuong', 'deNghi', 'linhVuc', 'donViNgan', 'trangThai'],
      facet: [{ k: 'trangThai', lb: 'Trạng thái' }, { k: 'doiTuong', lb: 'Đối tượng truy tìm' },
        { k: 'linhVuc', lb: 'Lĩnh vực' }, { k: 'donViNgan', lb: 'Đơn vị ra quyết định' }]
    },

    taikhoan: {
      nhan: 'Tài khoản nghi vấn', ic: 'archive', maK: 'soTaiKhoan',
      tim: ['soTaiKhoan', 'chuTaiKhoan', 'maHoSo'],
      loc: [
        g('Tài khoản', [
          f('soTaiKhoan', 'Số tài khoản', 'text'),
          f('nganHang', 'Ngân hàng', 'sel', DM.nganHang),
          f('chuTaiKhoan', 'Chủ tài khoản', 'text'),
          f('hinhThuc', 'Hình thức lừa đảo qua mạng', 'sel', DM.htLuaDao)
        ]),
        g('Giao dịch', [
          f('ck_tu', 'Từ ngày chuyển', 'dtu', null, { tren: 'tuNgay' }),
          f('ck_den', 'Đến ngày', 'dden', null, { tren: 'tuNgay' })
        ]),
        g('Hồ sơ thụ lý', [
          f('maHoSo', 'Mã vụ việc/vụ án', 'text'),
          f('donVi', 'Đơn vị thụ lý', 'sel', DV_OPT)
        ])
      ],
      cot: [c('stt', 'STT', 'stt'), c('soTaiKhoan', 'Số tài khoản nhận', 'link'),
        c('nganHang', 'Ngân hàng TK nhận'), c('chuTaiKhoan', 'Chủ tài khoản', 'main'),
        c('hinhThuc', 'Hình thức lừa đảo', 'wrap'), c('tuNgay', 'Từ ngày'), c('denNgay', 'Đến ngày'),
        c('tongTien', 'Tổng tiền nhận (đồng)'), c('soGiaoDich', 'Số giao dịch'),
        c('maHoSo', 'Mã vụ việc/vụ án'), c('donViNgan', 'Đơn vị thụ lý', 'wrap')],
      macDinh: ['stt', 'soTaiKhoan', 'nganHang', 'chuTaiKhoan', 'hinhThuc', 'tuNgay', 'tongTien', 'maHoSo'],
      facet: [{ k: 'nganHang', lb: 'Ngân hàng' }, { k: 'hinhThuc', lb: 'Hình thức lừa đảo' },
        { k: 'donViNgan', lb: 'Đơn vị thụ lý' }]
    }
  };

  /* thứ tự tab lấy đúng theo static TraCuuTH_View, thêm Tài khoản nghi vấn ở cuối */
var THU_TU = ['doituong', 'vuviec', 'vuan', 'vanban', 'kntc', 'truyna', 'truytim', 'taikhoan'];

  /* Câu hỏi hay dùng – chuyển 3 câu hỏi slide 16–18 thành thao tác một chạm */
  var CAU_HOI = [
    { lb: 'Chưa đăng ký hồ sơ nghiệp vụ', loai: 'vuan', dk: { dangKyHoSo: 'Chưa đăng ký' },
      mo: 'Vụ án đã khởi tố nhưng chưa đăng ký hồ sơ nghiệp vụ (slide tr.16). Mốc tính: Q-208 chưa chốt.' },
    { lb: 'Quá hạn giải quyết tin báo', loai: 'vuviec', dk: { hanNhom: 'Quá hạn' },
      mo: 'Vụ việc đã quá thời hạn giải quyết tố giác, tin báo (Đ147).' },
    { lb: 'Sắp hết hạn tạm giam', loai: 'doituong', dk: { bpnc: 'Tạm giam', hanNhom: 'Sắp hết hạn' },
      mo: 'Bị can đang bị tạm giam, còn dưới 10 ngày. Đang đo theo hạn của hồ sơ – Q-206.' },
    { lb: 'Chưa có kết luận điều tra', loai: 'vuan', dk: { trangThai: 'Đang điều tra' },
      mo: 'Vụ án còn đang điều tra, chưa ra bản kết luận điều tra.' },
    { lb: 'Tạm đình chỉ còn tồn', loai: 'vuan', dk: { trangThai: 'Tạm đình chỉ điều tra' },
      mo: 'Vụ án tạm đình chỉ điều tra còn tồn, cần rà soát phục hồi (Đ281, Đ235).' },
    { lb: 'Truy nã chưa bắt trên 1 năm', loai: 'truyna', dk: { quaMotNam: 'x' },
      mo: 'Quyết định truy nã ra từ năm trước, đối tượng chưa bị bắt.' }
  ];

  /* ---------------------------------------------------------------- Nhóm cột chiều 2
     Bố cục bảng lấy đúng theo mẫu báo cáo người dùng gửi 15/11/2026: phần định danh đứng
     trước, rồi hai khối lớn VỤ VIỆC và VỤ ÁN (mỗi khối tách theo vai trò trong hồ sơ và các
     dấu hiệu chậm muộn, kết quả), cuối cùng là Báo cáo đề xuất. Đầu bảng ghép hai tầng:
     tầng trên là tên khối, tầng dưới là tên cột. */
  var COT_VU_VIEC = [
    c('vv', 'Vụ việc', 'to'), c('vv_chinh', 'Thụ lý chính', 'num'),
    c('vv_tl', 'Thụ lý', 'num'), c('vv_tk', 'Thư ký tổng hợp', 'num'),
    c('vv_qh', 'Quá hạn tin báo', 'numx'), c('vv_dk', 'Chưa đăng ký hồ sơ', 'numx'),
    c('vv_tdc', 'Tạm đình chỉ', 'num')];
  var COT_VU_AN = [
    c('va', 'Vụ án', 'to'), c('va_chinh', 'Thụ lý chính', 'num'),
    c('va_tl', 'Thụ lý', 'num'), c('va_tk', 'Thư ký tổng hợp', 'num'),
    c('va_dk', 'Chưa đăng ký hồ sơ', 'numx'), c('va_tdc', 'Tạm đình chỉ', 'num'),
    c('va_dc', 'Đình chỉ', 'num'), c('va_dtl', 'Điều tra lại', 'num'),
    c('va_dtbs', 'Điều tra bổ sung', 'num')];
  var COT_BAO_CAO = [c('bcdx', 'Tổng số', 'to')];
  var COT_THEM = [
    c('va_qh', 'Quá hạn điều tra', 'numx'), c('khoiTo', 'Khởi tố', 'num'),
    c('khongKhoiTo', 'Không khởi tố', 'num'), c('truyTo', 'Đề nghị truy tố', 'num')];
  var COT_KY = [
    c('daPheDuyet', 'Đã phê duyệt', 'num'), c('daKy', 'Đã ký', 'num'),
    c('choDuyet', 'Đang chờ duyệt', 'num'), c('duyetQuaHan', 'Duyệt quá hạn', 'numx')];

  /* Nhóm cột khi nhìn theo CÁN BỘ */
  var NHOM_COT = [
    { id: 'g1', lb: 'Cán bộ', luon: true, phang: true, cot: [
      c('maCanBo', 'Số hiệu CAND'), c('hoTen', 'Họ và tên', 'main'),
      c('chucDanh', 'Chức danh', 'wrap'), c('chucVu', 'Chức vụ', 'wrap'),
      c('donViNgan', 'Đơn vị công tác', 'wrap')] },
    { id: 'g2', lb: 'Vụ việc', cot: COT_VU_VIEC },
    { id: 'g3', lb: 'Vụ án', cot: COT_VU_AN },
    { id: 'g4', lb: 'Báo cáo đề xuất', cot: COT_BAO_CAO },
    { id: 'g5', lb: 'Chậm muộn, kết quả khác', cot: COT_THEM },
    { id: 'g6', lb: 'Ký số, phê duyệt', cot: COT_KY },
    { id: 'g7', lb: 'Kỷ luật', cot: [c('viPham', 'Vi phạm kỷ luật'), c('biKhoiTo', 'Bị khởi tố')] }
  ];
  /* Nhóm cột khi nhìn theo LÃNH ĐẠO – mỗi dòng là một cán bộ lãnh đạo, số liệu là của
     TOÀN BỘ ĐƠN VỊ người đó phụ trách (đơn vị của mình và các đơn vị cấp dưới). */
  var NHOM_COT_LD = [
    { id: 'g1', lb: 'Lãnh đạo', luon: true, phang: true, cot: [
      c('hoTen', 'Họ và tên', 'main'), c('chucDanh', 'Chức danh', 'wrap'),
      c('chucVu', 'Chức vụ', 'wrap'), c('donViNgan', 'Đơn vị công tác', 'wrap')] },
    { id: 'g8', lb: 'Đơn vị phụ trách', cot: [
      c('soDonVi', 'Số đơn vị', 'to'), c('soCanBo', 'Số cán bộ', 'num')] },
    { id: 'g6', lb: 'Ký số, phê duyệt', cot: COT_KY },
    { id: 'g2', lb: 'Vụ việc', cot: COT_VU_VIEC },
    { id: 'g3', lb: 'Vụ án', cot: COT_VU_AN },
    { id: 'g4', lb: 'Báo cáo đề xuất', cot: COT_BAO_CAO },
    { id: 'g5', lb: 'Chậm muộn, kết quả khác', cot: COT_THEM }
  ];

  /* Danh sách vụ của một cán bộ – bấm từ bảng KPI cán bộ xuống */
  var COT_DS_VU = [
    c('ma', 'Mã vụ việc/vụ án', 'ma'), c('nhanLoai', 'Loại'),
    c('ten', 'Tên vụ việc, vụ án', 'main'), c('nhanVai', 'Vai trò trong hồ sơ', 'wrap'),
    c('ngayPhanCong', 'Ngày phân công'), c('trangThai', 'Trạng thái', 'wrap'),
    c('toiDanh', 'Tội danh', 'wrap'), c('hanChu', 'Hạn xử lý', 'due')];

  /* Nhóm cột khi nhìn theo ĐƠN VỊ – số của đơn vị là tổng của cán bộ thuộc đơn vị */
  var NHOM_COT_DV = [
    { id: 'g1', lb: 'Đơn vị', luon: true, phang: true, cot: [
      c('tenDonVi', 'Đơn vị', 'cay'), c('soCanBo', 'Số cán bộ', 'num')] },
    { id: 'g2', lb: 'Vụ việc', cot: COT_VU_VIEC },
    { id: 'g3', lb: 'Vụ án', cot: COT_VU_AN },
    { id: 'g4', lb: 'Báo cáo đề xuất', cot: COT_BAO_CAO },
    { id: 'g5', lb: 'Chậm muộn, kết quả khác', cot: COT_THEM },
    { id: 'g6', lb: 'Ký số, phê duyệt', cot: COT_KY },
    { id: 'g7', lb: 'Kỷ luật', cot: [c('soViPham', 'Cán bộ vi phạm', 'numx')] }
  ];

  /* ================================================================ 2. TRẠNG THÁI MÀN */
  var S = {
    loai: 'vuviec', dk: {}, cot: {}, vaiTro: 'gd-tinh', luu: [],
    cd2: 'donvi', dk2: { gomTT: 'x' }, dk2cb: {}, dk2ld: {}, mo2: {}, dsVu: '',
    /* khối cột bật/tắt riêng cho từng chiều: chiều lãnh đạo mặc định bày ký số, phê duyệt */
    nhom: {
      donvi: { g2: true, g3: true, g4: true },
      canbo: { g2: true, g3: true, g4: true },
      lanhdao: { g8: true, g6: true, g2: true, g3: true }
    },
    soTrang: 50, trang: 1, khuMo: {}, oChieu2: false, tuKhoan: false,
    dwRec: null, dwLoai: null
  };
  THU_TU.forEach(function (k) { S.cot[k] = LOAI[k].macDinh.slice(); });
  function vt() { return D.vaiTro.filter(function (v) { return v.id === S.vaiTro; })[0]; }

  /* ---- trục 1: phạm vi dữ liệu theo chức vụ (khóa cứng, không phải bộ lọc) */
  function thuocDV(ma, goc) {
    var cur = ma, i = 0;
    while (cur && i < 6) { if (cur === goc) return true; cur = (DVMAP[cur] || {}).cha; i++; }
    return false;
  }
  /* trục 2: hồ sơ khép kín – [Đề xuất Q-215] ẩn hoàn toàn ngoài vòng khép kín */
  function thayKhepKin(r, v) {
    if (v.id === 'tt-bo') return true;
    if (v.loc.canBoLa) return r.canBo === v.loc.canBoLa;
    if (v.loc.doi) return r.doi === v.loc.doi && thuocDV(r.donVi, v.loc.donVi);
    return false;
  }
  function trongPhamVi(r, v) {
    if (v.he && r.he !== v.he) return false;
    var l = v.loc, dv = DVMAP[r.donVi] || {};
    if (l.tinh && dv.tinh !== l.tinh) return false;
    if (l.donVi && !thuocDV(r.donVi, l.donVi)) return false;
    if (l.doi && r.doi !== l.doi) return false;
    if (l.canBoLa && r.canBo !== l.canBoLa) return false;
    if (r.khepKin && !thayKhepKin(r, v)) return false;
    return true;
  }
  function tapTrongPhamVi(loai) {
    var v = vt();
    return D.banGhi[loai].filter(function (r) { return trongPhamVi(r, v); });
  }

  /* ---- so khớp điều kiện lọc */
  function moiO(loai) {
    var ra = [];
    LOAI[loai].loc.forEach(function (n) { ra = ra.concat(n.o); });
    return ra;
  }
  function dinhNghia(loai, k) {
    var ds = moiO(loai), i;
    for (i = 0; i < ds.length; i++) if (ds[i].k === k) return ds[i];
    return null;
  }
  function khop(r, d, v) {
    if (v instanceof Array) {
      /* chọn nhiều giá trị: khớp nếu bản ghi mang MỘT TRONG các giá trị đã chọn */
      if (!v.length) return true;
      return v.indexOf(String(r[d.k])) >= 0;
    }
    if (v == null || v === '' || (typeof v === 'object' && !v.tu && !v.den)) return true;
    if (d.t === 'text') {
      var q = fold(v), ks = d.tren || [d.k], i;
      for (i = 0; i < ks.length; i++) if (fold(r[ks[i]]).indexOf(q) >= 0) return true;
      return false;
    }
    if (d.k === 'loaiDiaChi') return true;
    if (d.diaChiGop) {
      var loaiDc = S.dk[d.diaChiGop.loaiKey];
      if (loaiDc && d.diaChiGop.map[loaiDc]) {
        return String(r[d.diaChiGop.map[loaiDc]]) === String(v);
      }
      var allKs = Object.keys(d.diaChiGop.map);
      for (var j = 0; j < allKs.length; j++) {
        if (String(r[d.diaChiGop.map[allKs[j]]]) === String(v)) return true;
      }
      return false;
    }
    if (d.t === 'sel') return String(r[d.k]) === String(v);
    if (d.t === 'chk') return r[d.k] === 'x';
    if (d.t === 'num') {
      var n = +r[d.tren]; if (isNaN(n)) return false;
      return d.huong === 'tu' ? n >= +v : n <= +v;
    }
    if (d.t === 'dtu' || d.t === 'dden') {
      var x = dnum(r[d.tren]); if (!x) return false;
      return d.t === 'dtu' ? x >= dnum(v) : x <= dnum(v);
    }
    return true;
  }
  function ketQua() {
    var loai = S.loai, ds = tapTrongPhamVi(loai), k;
    for (k in S.dk) {
      var d = dinhNghia(loai, k); if (!d) continue;
      var v = S.dk[k];
      ds = ds.filter(function (r) { return khop(r, d, v); });
    }
    return ds;
  }

  /* ================================================================ 3. VẼ – KHUNG */
  /* Vai trò là của tài khoản đang đăng nhập, không phải thứ người dùng chọn trên màn:
     ô "Vai trò (bản mẫu)" đã bỏ theo yêu cầu 15/11/2026. Phạm vi dữ liệu vẫn áp ngầm trong
     trongPhamVi(). Hàm đổi vai trò giữ lại để chạy phép kiểm và để demo khi cần. */
  function veVaiTro() {
    if (window.DS) {
      var v0 = vt();
      DS.setPage({ user: { name: v0.tenCanBo || 'Nguyễn Văn A', role: v0.chucVu, unread: true } });
    }
  }
  function doiVaiTro(id) {
    if (!D.vaiTro.filter(function (x) { return x.id === id; }).length) return false;
    S.vaiTro = id; S.dk = {}; S.dk2 = { gomTT: 'x' }; S.dk2cb = {}; S.mo2 = {}; S.trang = 1;
    var v = vt();
    if (window.DS) DS.setPage({ user: { name: v.tenCanBo || 'Nguyễn Văn A', role: v.chucVu, unread: true } });
    veTatCa();
    return true;
  }

  /* Phạm vi dữ liệu không còn hiện thành dải trên màn (người dùng yêu cầu 14/11/2026);
     vẫn áp ngầm trong trongPhamVi(). Ô chọn vai trò đã bỏ (15/11/2026) nên nội dung này
     chuyển vào chú giải của ô đếm bản ghi cạnh tên màn. */
  function vePhamVi() {
    var v = vt(), loai = S.loai;
    var ngoai = D.banGhi[loai].length - tapTrongPhamVi(loai).length;
    var mx = { M1: 'Mức 1 – chỉ số liệu tổng hợp', M2: 'Mức 2 – không mở chi tiết hồ sơ',
      M3: 'Mức 3 – mở được chi tiết hồ sơ' }[v.mucXem];
    $('#ptCount').setAttribute('title',
      'Phạm vi dữ liệu: ' + v.pham + '\n' + mx +
      '\nNgoài phạm vi: ' + so(ngoai) + ' bản ghi, không hiển thị' +
      '\nĐặt theo chức vụ, không sửa được trên màn. Căn cứ: ' + v.canCu);
  }

  function veCauHoi() {
    $('#boxHoi').innerHTML = CAU_HOI.map(function (h, i) {
      var v = vt(), ds = D.banGhi[h.loai].filter(function (r) { return trongPhamVi(r, v); });
      Object.keys(h.dk).forEach(function (k) {
        var d = dinhNghia(h.loai, k); if (!d) return;
        ds = ds.filter(function (r) { return khop(r, d, h.dk[k]); });
      });
      return '<button class="seg__b" type="button" data-hoi="' + i + '" title="' + esc(h.mo) + '">' +
        esc(h.lb) + ' <span class="chip">' + so(ds.length) + '</span></button>';
    }).join('');
    $$('#boxHoi [data-hoi]').forEach(function (b) {
      b.addEventListener('click', function () {
        var h = CAU_HOI[+b.getAttribute('data-hoi')];
        S.loai = h.loai; S.dk = {};
        Object.keys(h.dk).forEach(function (k) { S.dk[k] = h.dk[k]; });
        S.oChieu2 = false; S.oDaChieu = false;
        veTatCa();
        $('#cardBang').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function veLoai() {
    var v = vt();
    var h = THU_TU.map(function (k) {
      var n = D.banGhi[k].filter(function (r) { return trongPhamVi(r, v); }).length;
      return '<button class="tab' + (k === S.loai && !S.oChieu2 && !S.oDaChieu ? ' is-active' : '') +
        '" type="button" data-loai="' + k + '" title="' + so(n) + ' bản ghi trong phạm vi">' +
        esc(LOAI[k].nhan) + '</button>';
    }).join('');
    h += '<span class="tcth-tabsep"></span><button class="tab' + (S.oChieu2 && !S.oDaChieu ? ' is-active' : '') +
      '" type="button" data-cd2="1">Đơn vị, cán bộ</button>';
    h += '<span class="tcth-tabsep"></span><button class="tab' + (S.oDaChieu ? ' is-active' : '') +
      '" type="button" data-dc="1">Tra cứu đa chiều</button>';
    $('#tabLoai').innerHTML = h;
    $$('#tabLoai [data-loai]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.oChieu2 = false; S.oDaChieu = false; S.loai = b.getAttribute('data-loai'); S.dk = {}; S.trang = 1;
        veTatCa();
      });
    });
    $('#tabLoai [data-cd2]').addEventListener('click', function () {
      S.oChieu2 = true; S.oDaChieu = false; doiNgan(); veLoai(); veChieu2();
    });
    $('#tabLoai [data-dc]').addEventListener('click', function () {
      S.oDaChieu = true; doiNgan(); veLoai();
      if (window.__NL && typeof window.__NL.ve === 'function') window.__NL.ve();
    });
    doiNgan();
  }
  function doiNgan() {
    $('#pnA').classList.toggle('is-active', !S.oChieu2 && !S.oDaChieu);
    $('#pnB').classList.toggle('is-active', !!S.oChieu2 && !S.oDaChieu);
    $('#pnC').classList.toggle('is-active', !!S.oDaChieu);
    document.body.classList.toggle('is-dachieu', !!S.oDaChieu);
  }

  /* ---- lưới điều kiện lọc */
  /* Danh mục của một ô, sau khi áp các ràng buộc dây chuyền. */
  function danhMucCua(d) {
    var dm = d.dm || [];
    if (d.theoBoLuat) {
      var bl = S.dk.boLuat;
      dm = bl ? (DM.toiDanhTheoBoLuat[bl] || []) : dm;
    }
    if (d.theoToiDanh) {
      var td = S.dk.toiDanh;
      var ds = (td instanceof Array) ? td : (td ? [td] : []);
      if (ds.length) {
        var gop = [];
        ds.forEach(function (x) {
        (DM.khoanTheoToiDanh[x] || []).forEach(function (k) {
          if (gop.indexOf(k) < 0) gop.push(k);
        });
        });
        gop.sort(function (a, b) { return (+a.split(' ')[1]) - (+b.split(' ')[1]); });
        dm = gop;
      }
    }
    if (d.theoTinhChon) {
      var t = S.dk[d.theoTinhChon];
      dm = t ? ((DM.diaBan[t] || {}).xa || []) : [];
    }
    if (d.theoTinh) {
      /* SRS: danh sách cơ sở giam giữ lấy theo tỉnh của đơn vị người đang đăng nhập.
         Vai trò cấp Bộ không gắn tỉnh nên thấy toàn bộ danh mục. */
      var tinh = (vt().loc || {}).tinh || (DVMAP[(vt().loc || {}).donVi] || {}).tinh;
      dm = tinh ? (DM.noiGiamGiu[tinh] || [])
        : Object.keys(DM.noiGiamGiu).reduce(function (h, t) {
        return h.concat(DM.noiGiamGiu[t]);
        }, []);
    }
    return dm;
  }

  function oLoc(d) {
    var v = S.dk[d.k], id = 'lc_' + d.k;
    if (d.t === 'dtu' || d.t === 'dden') {
      return '<label class="fld is-float"><input class="fld__ctl" type="date" id="' + id +
        '" data-fk="' + d.k + '" value="' + esc(v || '') + '">' +
        '<span class="fld__lb" title="' + esc(d.lb) + '">' + esc(d.lb) + '</span></label>';
    }
    if (d.t === 'chk') {
      return '<label class="chk"><input type="checkbox" data-fk="' + d.k + '"' + (v ? ' checked' : '') + '>' +
        esc(d.lb) + '</label>';
    }
    if (d.t === 'msel') {
      var rawM = S.dk[d.k], ds = (rawM instanceof Array) ? rawM : (rawM ? [rawM] : []);
      /* Nhãn nổi đặt bằng class trên thẻ bọc: shell.js chỉ gỡ is-filled của .fld__ctl
         theo thuộc tính value, mà nút thì không có value. */
      return '<label class="fld fld--msel' + (ds.length ? ' is-float' : '') +
        (d.rong ? ' s2' : '') + '">' +
        '<button type="button" class="fld__ctl fld__ctl--msel" id="' + id +
        '" data-msel="' + d.k + '">' +
        esc(ds.length > 2 ? ds.length + ' giá trị đã chọn' : ds.join(', ')) + '</button>' +
        '<span class="fld__lb" title="' + esc(d.lb) + '">' + esc(d.lb) + '</span></label>';
    }
    if (d.t === 'sel' && d.suyRa && mucDoSuyRa()) {
      return '<label class="fld"><input class="fld__ctl" id="' + id + '" readonly value="' +
        esc(mucDoSuyRa()) + '"><span class="fld__lb">' + esc(d.lb) +
        ' (theo khoản)</span></label>';
    }
    if (d.t === 'sel') {
      var dm = danhMucCua(d);
      var ops = dm.map(function (o) {
        var val = (typeof o === 'object') ? o.v : o, txt = (typeof o === 'object') ? o.t : o;
        return '<option value="' + esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(txt) + '</option>';
      }).join('');
      return '<label class="fld' + (d.rong ? ' s2' : '') + '"><select class="fld__ctl" id="' +
        id + '" data-fk="' + d.k + '">' +
        '<option value=""></option>' + ops + '</select><span class="fld__lb">' + esc(d.lb) + '</span></label>';
    }
    return '<label class="fld' + (d.rong ? ' s2' : '') + '"><input class="fld__ctl" type="' +
      (d.t === 'num' ? 'number' : 'text') +
      '" id="' + id + '" data-fk="' + d.k + '" value="' + esc(v || '') + '">' +
      '<span class="fld__lb" title="' + esc(d.lb) + '">' + esc(d.lb) + '</span></label>';
  }

  /* Đ9 BLHS: mức độ nghiêm trọng là hệ quả của khung hình phạt quy định tại khoản.
     Có đủ điều + khoản thì mức độ không còn là lựa chọn tự do. Bảng ánh xạ: [Unverified] – Q-237. */
  function mucDoSuyRa() {
    var td = S.dk.toiDanh, k = S.dk.khoan;
    if (td instanceof Array) { if (td.length !== 1) return ''; td = td[0]; }
    if (!td || !k) return '';
    return ((DM.mucDoTheoKhoan || {})[td] || {})[k] || '';
  }
  function dongBoMucDo() {
    var m = mucDoSuyRa();
    if (m) S.dk.mucDo = m; else if (S.tuKhoan) delete S.dk.mucDo;
    S.tuKhoan = !!m;
  }

  /* Khu nào đang đặt điều kiện thì phải mở ra, để người dùng thấy ngay mình đang lọc gì. */
  function demDieuKienKhu(n) {
    return n.o.filter(function (d) {
      var v = S.dk[d.k];
      if (v == null || v === '') return false;
      if (v instanceof Array) return v.length > 0;
      if (typeof v === 'object') return !!(v.tu || v.den);
      return true;
    }).length;
  }
  function moKhuTheoDieuKien() {
    var mo = S.khuMo[S.loai] || (S.khuMo[S.loai] = {});
    /* Nhóm 0 (định danh) luôn hiện; các nhóm còn lại đóng mặc định, chỉ tự mở khi đang có điều kiện. */
    LOAI[S.loai].loc.forEach(function (n, i) { if (i > 0 && demDieuKienKhu(n)) mo[i] = true; });
  }
  function khuDangMo(i) {
    if (i === 0) return true;
    var mo = S.khuMo[S.loai];
    return !!(mo && mo[i]);
  }
  function parseNgayVN(s) {
    var m = /^\s*(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\s*$/.exec(s || '');
    if (!m) return '';
    var d = ('0' + m[1]).slice(-2), mo = ('0' + m[2]).slice(-2), y = m[3];
    if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31) return '';
    return y + '-' + mo + '-' + d;
  }
  function tenCap(d) {
    return d.lb
      .replace(/\s*từ ngày$/i, '')
      .replace(/\s*từ$/i, '')
      .replace(/^Từ ngày\s*/i, '')
      .trim() || d.lb;
  }
  function tenGiaTriOptLoc(d, val) {
    var dm = danhMucCua(d) || [];
    for (var i = 0; i < dm.length; i++) {
      var x = dm[i];
      if (typeof x === 'object' && String(x.v) === String(val)) return x.t;
    }
    return String(val);
  }
  function veDangLoc() {
    var box = $('#boxDangLoc'); if (!box) return;
    var L = LOAI[S.loai], chips = [];
    L.loc.forEach(function (n) {
      for (var i = 0; i < n.o.length; i++) {
        var d = n.o[i], sau = n.o[i + 1];
        if (d.t === 'dtu' && sau && sau.t === 'dden' && sau.tren === d.tren) {
          var v1 = S.dk[d.k], v2 = S.dk[sau.k];
          if (v1 || v2) {
            var txtD = (v1 ? ngayVN(v1) : '…') + ' – ' + (v2 ? ngayVN(v2) : '…');
            chips.push({ ks: d.k + ',' + sau.k, lb: tenCap(d), val: txtD });
          }
          i++; continue;
        }
        if (d.t === 'num' && sau && sau.t === 'num' && sau.tren === d.tren) {
          var n1 = S.dk[d.k], n2 = S.dk[sau.k];
          if ((n1 != null && n1 !== '') || (n2 != null && n2 !== '')) {
            var txtN = (n1 != null && n1 !== '' ? n1 : '…') + ' – ' + (n2 != null && n2 !== '' ? n2 : '…');
            chips.push({ ks: d.k + ',' + sau.k, lb: tenCap(d), val: txtN });
          }
          i++; continue;
        }
        var v = S.dk[d.k];
        if (v == null || v === '' || (v instanceof Array && !v.length)) continue;
        var valTxt = d.t === 'chk' ? '' : (v instanceof Array ? v.join(', ') : (d.t === 'sel' ? tenGiaTriOptLoc(d, v) : String(v)));
        chips.push({ ks: d.k, lb: d.lb, val: valTxt, chk: d.t === 'chk' });
      }
    });
    if (!chips.length) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    box.innerHTML = '<span class="dang-loc__lbl">Đang lọc:</span>' + chips.map(function (c) {
      return '<span class="dl-chip"><span class="dl-chip__k">' + esc(c.lb) + (c.chk ? '' : ':') + '</span>' +
        (c.chk ? '' : '<span class="dl-chip__v">' + esc(c.val) + '</span>') +
        '<button type="button" class="dl-chip__x" data-dl-x="' + esc(c.ks) + '" title="Bỏ tiêu chí">✕</button></span>';
    }).join('');
    $$('#boxDangLoc [data-dl-x]').forEach(function (b) {
      b.addEventListener('click', function () {
        b.getAttribute('data-dl-x').split(',').forEach(function (k) {
          delete S.dk[k];
          if (k === 'boLuat') { delete S.dk.toiDanh; delete S.dk.khoan; dongBoMucDo(); }
          if (k === 'toiDanh') { delete S.dk.khoan; dongBoMucDo(); }
          if (k === 'khoan') dongBoMucDo();
          var oXa = moiO(S.loai).filter(function (x) { return x.theoTinhChon === k; })[0];
          if (oXa) delete S.dk[oXa.k];
        });
        S.trang = 1;
        veKhuBar(); veLoc(); capNhat();
      });
    });
  }
  function veKhuBar() {
    var L = LOAI[S.loai];
    var html = L.loc.map(function (n, i) {
      if (i === 0) return '';
      var dem = demDieuKienKhu(n);
      var mo = khuDangMo(i);
      var ten = n.o.map(function (d) { return d.lb; }).join(' · ');
      return '<button class="khu-chip' + (mo ? ' is-on' : '') + (dem ? ' has-val' : '') + '" type="button" ' +
        'data-khu="' + i + '" title="' + esc(n.nhom + ': ' + ten) + '">' +
        (mo ? '' : '<span class="khu-chip__p">+</span>') + esc(n.nhom) +
        (dem ? '<span class="khu-dot" title="' + dem + ' điều kiện đang lọc"></span>' : '') + '</button>';
    }).join('');
    $('#khuBar').innerHTML = html;
    $$('#khuBar [data-khu]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-khu');
        var mo = S.khuMo[S.loai] || (S.khuMo[S.loai] = {});
        mo[i] = !mo[i];
        veKhuBar(); veLoc();
      });
    });
  }
  $('#btnMoHet').addEventListener('click', function () {
    var mo = S.khuMo[S.loai] = {};
    LOAI[S.loai].loc.forEach(function (n, i) { if (i > 0) mo[i] = true; });
    veKhuBar(); veLoc();
  });
  $('#btnThuHet').addEventListener('click', function () {
    S.khuMo[S.loai] = {};
    moKhuTheoDieuKien();
    veKhuBar(); veLoc();
  });

  function dungNhomHtml(n, iKhu) {
    var o = '', chk = '', chkCount = 0;
    for (var i = 0; i < n.o.length; i++) {
      var d = n.o[i], sau = n.o[i + 1];
      if (d.t === 'chk') { chk += oLoc(d); chkCount++; continue; }
      if (d.t === 'dtu' && sau && sau.t === 'dden' && sau.tren === d.tren) {
        var v1 = S.dk[d.k] ? ngayVN(S.dk[d.k]) : '';
        var v2 = S.dk[sau.k] ? ngayVN(S.dk[sau.k]) : '';
        var lbD = tenCap(d);
        o += '<div class="fld fld--kep"><div class="fld-kep">' +
          '<input class="fld-kep__in" type="text" inputmode="numeric" maxlength="10" placeholder="dd/mm/yyyy" data-fk="' + d.k + '" data-dtvn="1" value="' + esc(v1) + '">' +
          '<span class="fld-kep__sep">–</span>' +
          '<input class="fld-kep__in" type="text" inputmode="numeric" maxlength="10" placeholder="dd/mm/yyyy" data-fk="' + sau.k + '" data-dtvn="1" value="' + esc(v2) + '">' +
          '</div><span class="fld__lb" title="' + esc(lbD) + '">' + esc(lbD) + '</span></div>';
        i++; continue;
      }
      if (d.t === 'num' && sau && sau.t === 'num' && sau.tren === d.tren) {
        var n1 = S.dk[d.k] != null ? S.dk[d.k] : '';
        var n2 = S.dk[sau.k] != null ? S.dk[sau.k] : '';
        var lbN = tenCap(d);
        o += '<div class="fld fld--kep"><div class="fld-kep">' +
          '<input class="fld-kep__in" type="number" placeholder="Từ" data-fk="' + d.k + '" value="' + esc(n1) + '">' +
          '<span class="fld-kep__sep">–</span>' +
          '<input class="fld-kep__in" type="number" placeholder="Đến" data-fk="' + sau.k + '" value="' + esc(n2) + '">' +
          '</div><span class="fld__lb" title="' + esc(lbN) + '">' + esc(lbN) + '</span></div>';
        i++; continue;
      }
      o += oLoc(d);
    }
    if (chk) {
      o += (o && chkCount === 1)
        ? '<div class="chk-inline">' + chk + '</div>'
        : '<div class="chk-dai">' + chk + '</div>';
    }
    return '<section class="nhomloc' + (iKhu === 0 ? ' nhomloc--dd' : '') + '"' +
      (khuDangMo(iKhu) ? '' : ' hidden') + '><span class="nhomloc__t">' + esc(n.nhom) +
      '</span><div class="grid">' + o + '</div></section>';
  }

  function veLoc() {
    var L = LOAI[S.loai];
    var htmlDD = '', htmlMo = '';
    L.loc.forEach(function (n, iKhu) {
      if (iKhu === 0) htmlDD += dungNhomHtml(n, 0);
      else htmlMo += dungNhomHtml(n, iKhu);
    });
    var elDD = $('#locDinhDanh'), elMo = $('#locNhanh');
    if (elDD) elDD.innerHTML = htmlDD;
    if (elMo) elMo.innerHTML = htmlMo;
    var root = $('#pnA .card--filter');
    if (window.DS && root) DS.wire(root);
    $$('#pnA .card--filter [data-msel]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        moChonNhieu(el.getAttribute('data-msel'));
      });
    });
    $$('#pnA .card--filter [data-fk]').forEach(function (el) {
      var isDtVn = el.getAttribute('data-dtvn') === '1';
      var ev = (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date')
        ? 'change' : 'input';
      el.addEventListener(ev, function () {
        var k = el.getAttribute('data-fk');
        var val;
        if (isDtVn) {
          var raw = el.value.trim();
          if (!raw) { val = ''; }
          else {
            var iso = parseNgayVN(raw);
            if (!iso) return; /* đợi gõ đủ dd/mm/yyyy */
            val = iso;
          }
        } else {
          val = el.type === 'checkbox' ? (el.checked ? 'x' : '') : el.value.trim();
        }
        if (val === '') delete S.dk[k]; else S.dk[k] = val;
        if (k === 'boLuat') {
          var ds = val ? (DM.toiDanhTheoBoLuat[val] || []) : null;
          if (ds && S.dk.toiDanh) {
            var giu = (S.dk.toiDanh instanceof Array ? S.dk.toiDanh : [S.dk.toiDanh])
              .filter(function (x) { return ds.indexOf(x) >= 0; });
            if (!giu.length) { delete S.dk.toiDanh; delete S.dk.khoan; }
            else S.dk.toiDanh = giu;
          }
          dongBoMucDo(); moKhuTheoDieuKien(); veKhuBar(); veLoc(); capNhat(); return;
        }
        if (k === 'toiDanh') {
          var dsk = val ? (DM.khoanTheoToiDanh[val] || []) : null;
          if (S.dk.khoan && dsk && dsk.indexOf(S.dk.khoan) < 0) delete S.dk.khoan;
          dongBoMucDo(); moKhuTheoDieuKien(); veKhuBar(); veLoc(); capNhat(); return;
        }
        if (k === 'khoan') {
          dongBoMucDo(); moKhuTheoDieuKien(); veKhuBar(); veLoc(); capNhat(); return;
        }
        var oXa = moiO(S.loai).filter(function (x) { return x.theoTinhChon === k; })[0];
        if (oXa) { delete S.dk[oXa.k]; veKhuBar(); veLoc(); capNhat(); return; }
        veKhuBar(); veDangLoc();
        if (ev === 'change') capNhat(); else capNhatCho();
      });
    });
    veDangLoc();
  }
  var _t = null;
  function capNhatCho() { clearTimeout(_t); _t = setTimeout(capNhat, 250); }

  /* ---- Thẻ kết quả tổng hợp. Mỗi tab có một bộ thẻ trả lời câu hỏi hay gặp nhất của
     nhóm đó; bấm một thẻ là đặt luôn điều kiện tương ứng, bấm lại thì bỏ. */
  var THE = {
    doituong: [
      { lb: 'Đang tạm giam', dk: { bpnc: ['Tạm giam'] }, mo: 'Bị can đang bị tạm giam' },
      { lb: 'Đang tạm giữ', dk: { bpnc: ['Tạm giữ'] }, mo: 'Người đang bị tạm giữ' },
      { lb: 'VKS không phê chuẩn', dk: { trangThaiPheChuan: ['Không phê chuẩn'] },
        canh: 'err', mo: 'Lệnh, quyết định ngăn chặn bị Viện kiểm sát từ chối phê chuẩn (Đ113 K1)' },
      { lb: 'Đang truy nã', dk: { trangThaiTruyNa: 'Truy nã' }, canh: 'warn',
        mo: 'Đối tượng đang bị truy nã' },
      { lb: 'Sắp hết hạn ngăn chặn', dk: { hanNhom: 'Sắp hết hạn' }, canh: 'warn',
        mo: 'Thời hạn tạm giữ, tạm giam còn dưới 10 ngày' }
    ],
    vuviec: [
      { lb: 'Quá hạn giải quyết', dk: { hanNhom: 'Quá hạn' }, canh: 'err',
        mo: 'Quá thời hạn giải quyết tố giác, tin báo (Đ147)' },
      { lb: 'Sắp hết hạn', dk: { hanNhom: 'Sắp hết hạn' }, canh: 'warn' },
      { lb: 'Đang giải quyết', dk: { trangThai: 'Đang giải quyết' } },
      { lb: 'Chưa đăng ký hồ sơ', dk: { dangKyHoSo: 'Chưa đăng ký' }, canh: 'warn' },
      { lb: 'Đã khởi tố vụ án', dk: { giaiDoan: 'Khởi tố vụ án' } }
    ],
    vuan: [
      { lb: 'Quá hạn điều tra', dk: { hanNhom: 'Quá hạn' }, canh: 'err' },
      { lb: 'Sắp hết hạn', dk: { hanNhom: 'Sắp hết hạn' }, canh: 'warn' },
      { lb: 'Chưa có kết luận điều tra', dk: { trangThai: 'Đang điều tra' } },
      { lb: 'Tạm đình chỉ còn tồn', dk: { trangThai: 'Tạm đình chỉ điều tra' }, canh: 'warn' },
      { lb: 'Chưa đăng ký hồ sơ', dk: { dangKyHoSo: 'Chưa đăng ký' }, canh: 'warn' }
    ],
    vanban: [
      { lb: 'Đang có hiệu lực', dk: { trangThaiHieuLuc: 'Đang có hiệu lực' } },
      { lb: 'VKS hủy bỏ', dk: { trangThaiHieuLuc: 'Không có hiệu lực (VKS hủy)' }, canh: 'err' },
      { lb: 'Thủ trưởng hủy', dk: { trangThaiHieuLuc: 'Không có hiệu lực (Thủ trưởng hủy – BM 45)' },
        canh: 'err' },
      { lb: 'Chờ cấp số', dk: { trangThaiCapSo: 'Chờ cấp số' }, canh: 'warn' }
    ],
    kntc: [
      { lb: 'Khiếu nại', dk: { phanLoai: 'Khiếu nại' } },
      { lb: 'Tố cáo', dk: { phanLoai: 'Tố cáo' } },
      { lb: 'Đang giải quyết', dk: { trangThai: 'Đang giải quyết' } },
      { lb: 'Quá hạn giải quyết', dk: { hanNhom: 'Quá hạn' }, canh: 'err' }
    ],
    truyna: [
      { lb: 'Chưa bắt được', dk: { trangThai: 'Chưa bắt' }, canh: 'warn' },
      { lb: 'Chưa bắt trên 1 năm', dk: { quaMotNam: 'x' }, canh: 'err' },
      { lb: 'Đã bắt', dk: { trangThai: 'Đã bắt' } },
      { lb: 'Đặc biệt nguy hiểm', dk: { loaiTruyNa: 'Truy nã đặc biệt nguy hiểm' }, canh: 'err' },
      { lb: 'Truy nã toàn quốc', dk: { phamVi: 'Toàn quốc' } }
    ],
    truytim: [
      { lb: 'Đang truy tìm', dk: { trangThai: 'Đang truy tìm' }, canh: 'warn' },
      { lb: 'Đã tìm thấy', dk: { trangThai: 'Đã tìm thấy' } },
      { lb: 'Người bỏ trốn', dk: { doiTuong: 'Người bỏ trốn' } },
      { lb: 'Người mất tích', dk: { doiTuong: 'Người mất tích' } }
    ],
    taikhoan: [
      { lb: 'Giả danh cơ quan nhà nước', dk: { hinhThuc: 'Giả danh cơ quan nhà nước' } },
      { lb: 'Đầu tư tài chính', dk: { hinhThuc: 'Đầu tư tài chính, chứng khoán' } },
      { lb: 'Tuyển cộng tác viên', dk: { hinhThuc: 'Tuyển cộng tác viên online' } },
      { lb: 'Vay tiền qua ứng dụng', dk: { hinhThuc: 'Vay tiền qua ứng dụng' } }
    ]
  };

  function bangNhau(a, b) {
    if (a instanceof Array || b instanceof Array) {
      var x = a instanceof Array ? a : (a ? [a] : []);
      var y = b instanceof Array ? b : (b ? [b] : []);
      return x.length === y.length && x.every(function (v) { return y.indexOf(v) >= 0; });
    }
    return String(a == null ? '' : a) === String(b == null ? '' : b);
  }
  function theDangBat(t) {
    return Object.keys(t.dk).every(function (k) { return bangNhau(S.dk[k], t.dk[k]); });
  }
  function veThe(ds) {
    var tong = ds.length;
    var html = '<div class="blv-tile tq-still"><div class="blv-tile__top">' +
      '<span class="blv-tile__n">' + so(tong) + '</span></div>' +
      '<span class="blv-tile__t">Kết quả tra cứu</span>' +
      '<span class="blv-tile__s">' + esc(LOAI[S.loai].nhan) + ' trong phạm vi dữ liệu</span></div>';
    (THE[S.loai] || []).forEach(function (t, i) {
      var n = ds.filter(function (r) {
        return Object.keys(t.dk).every(function (k) {
          var d = dinhNghia(S.loai, k);
          return d ? khop(r, d, t.dk[k]) : true;
        });
      }).length;
      var on = theDangBat(t);
      var cls = n ? (t.canh === 'err' ? ' blv-tile--err' : t.canh === 'warn' ? ' blv-tile--warn' : '') : '';
      html += '<button class="blv-tile' + cls + (on ? ' is-on' : '') + '" type="button" data-the="' + i +
        '" title="' + esc(t.mo || t.lb) + '"><div class="blv-tile__top">' +
        '<span class="blv-tile__n">' + so(n) + '</span></div>' +
        '<span class="blv-tile__t">' + esc(t.lb) + '</span>' +
        '<span class="blv-tile__s">' + (tong ? Math.round(n * 100 / tong) : 0) + '% kết quả' +
        (on ? ' · đang lọc' : '') + '</span></button>';
    });
    var nThe = 1 + (THE[S.loai] || []).length;
    $('#boxThe').className = 'blv-tiles blv-tiles--' + (nThe >= 6 ? '6' : '5');
    $('#boxThe').innerHTML = html;
    $$('#boxThe [data-the]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = THE[S.loai][+b.getAttribute('data-the')];
        var bat = theDangBat(t);
        Object.keys(t.dk).forEach(function (k) {
          if (bat) delete S.dk[k]; else S.dk[k] = t.dk[k];
        });
        if (t.dk.toiDanh || t.dk.khoan) dongBoMucDo();
        S.trang = 1;
        moKhuTheoDieuKien();
        veKhuBar(); veLoc(); capNhat();
      });
    });
  }

  /* ---- facet: kết quả chia theo */
  function veFacet(ds) {
    var L = LOAI[S.loai];
    $('#boxFacet').innerHTML = L.facet.map(function (fc) {
      var dem = {}, i;
      ds.forEach(function (r) { var v = r[fc.k] || '(trống)'; dem[v] = (dem[v] || 0) + 1; });
      var rows = Object.keys(dem).map(function (v) { return { v: v, n: dem[v] }; })
        .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
      var max = rows.length ? rows[0].n : 1;
      var html = rows.map(function (r) {
        var on = String(S.dk[fc.k]) === r.v;
        return '<button class="dsh-bar' + (on ? ' is-on' : '') + '" type="button" data-fk="' + esc(fc.k) +
          '" data-fv="' + esc(r.v) + '"><span class="dsh-bar__n">' + esc(r.v) + '</span>' +
          '<span class="dsh-bar__w"><i class="dsh-bar__t" style="width:' + Math.max(2, Math.round(r.n * 100 / max)) + '%"></i></span>' +
          '<span class="dsh-bar__v">' + so(r.n) + '</span></button>';
      }).join('') || '<span class="t12" style="color:var(--c-text-2)">Không có dữ liệu</span>';
      return '<div class="cdh-col c3"><div class="fct"><span class="fct__t">' + esc(fc.lb) + '</span>' + html + '</div></div>';
    }).join('');
    $$('#boxFacet [data-fk]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-fk'), v = b.getAttribute('data-fv');
        if (String(S.dk[k]) === v) delete S.dk[k]; else S.dk[k] = v;
        if (k === 'toiDanh' || k === 'khoan') dongBoMucDo();
        moKhuTheoDieuKien(); veKhuBar(); veLoc(); capNhat();
      });
    });
  }

  /* ---- bảng kết quả */
  function oBang(r, col, i) {
    if (col.kieu === 'stt') return '<td class="c">' + (i + 1) + '</td>';
    if (col.kieu === 'due') {
      if (!r.hanChu || r.hanChu === '—') return '<td>—</td>';
      return '<td><span class="due ' + esc(r.hanCls) + '">' + esc(r.hanChu) + '</span>' +
        '<span class="due__note" title="' + esc(r.hanCanCu) + '">' + esc(r.hanCanCu) + '</span></td>';
    }
    var v = r[col.k];
    if (col.kieu === 'link') return '<td class="sticky"><a class="link" href="#" data-mo="1">' + esc(v) + '</a></td>';
    if (col.kieu === 'ma') return '<td><a class="link" href="#" data-mo="1">' + esc(v) + '</a></td>';
    if (col.kieu === 'main') return '<td class="col-main" title="' + esc(v) + '"><div class="clamp">' + esc(v) + '</div></td>';
    if (col.kieu === 'wrap') return '<td class="wrap" title="' + esc(v || '') + '"><div class="clamp">' + esc(v || '—') + '</div></td>';
    return '<td>' + esc(v === '' || v == null ? '—' : v) + '</td>';
  }

  function veBang(ds) {
    var L = LOAI[S.loai], cols = L.cot.filter(function (x) { return S.cot[S.loai].indexOf(x.k) >= 0; });
    var v = vt(), gioiHan = S.soTrang;
    $('#bang thead').innerHTML = '<tr>' + cols.map(function (x) {
      return '<th' + (x.kieu === 'stt' ? ' class="c"' : x.kieu === 'link' ? ' class="sticky"' :
        x.kieu === 'main' ? ' class="col-main"' : '') + '>' + esc(x.lb) + '</th>';
    }).join('') + '</tr>';

    if (v.mucXem === 'M1') {
      $('#bang tbody').innerHTML = '<tr class="empty"><td colspan="' + cols.length + '">' +
        'Vai trò này chỉ được xem số liệu tổng hợp (mức 1).</td></tr>';
      $('#phanTrang').innerHTML = '';
      return;
    }
    if (!ds.length) {
      $('#bang tbody').innerHTML = '<tr class="empty"><td colspan="' + cols.length + '">Chưa có dữ liệu</td></tr>';
      $('#phanTrang').innerHTML = '';
      return;
    }
    var soTr = Math.max(1, Math.ceil(ds.length / gioiHan));
    if (S.trang > soTr) S.trang = soTr;
    var tu = (S.trang - 1) * gioiHan;
    $('#bang tbody').innerHTML = ds.slice(tu, tu + gioiHan).map(function (r, i) {
      return '<tr data-i="' + i + '">' + cols.map(function (x) { return oBang(r, x, i); }).join('') + '</tr>';
    }).join('');
    $$('#bang tbody tr').forEach(function (tr) {
      tr.addEventListener('click', function () {
        $$('#bang tbody tr').forEach(function (x) { x.classList.toggle('is-sel', x === tr); });
        moNganKeo(ds[tu + (+tr.getAttribute('data-i'))], S.loai);
      });
    });
    vePhanTrang(ds.length, soTr, tu, gioiHan);
  }

  /* Thanh phân trang nằm ở CUỐI bảng: cho biết đang xem đoạn nào, đi trang, đổi số bản ghi. */
  function vePhanTrang(tong, soTr, tu, gioiHan) {
    if (!tong) { $('#phanTrang').innerHTML = ''; return; }
    var den = Math.min(tu + gioiHan, tong);
    var ds = [], i;
    if (soTr <= 7) { for (i = 1; i <= soTr; i++) ds.push(i); }
    else {
      ds.push(1);
      var d = Math.max(2, S.trang - 1), c = Math.min(soTr - 1, S.trang + 1);
      if (d > 2) ds.push(0);
      for (i = d; i <= c; i++) ds.push(i);
      if (c < soTr - 1) ds.push(0);
      ds.push(soTr);
    }
    $('#phanTrang').innerHTML =
      '<span>Hiển thị <b>' + so(tu + 1) + '–' + so(den) + '</b> trong <b>' + so(tong) + '</b> kết quả</span>' +
      '<span class="phan-trang__nut">' +
      '<button type="button" data-nav="1" data-tr="' + (S.trang - 1) + '"' + (S.trang === 1 ? ' disabled' : '') + '>‹</button>' +
      ds.map(function (n) {
        return n ? '<button type="button" data-tr="' + n + '"' + (n === S.trang ? ' class="is-on"' : '') +
          '>' + n + '</button>' : '<span class="cach">…</span>';
      }).join('') +
      '<button type="button" data-nav="1" data-tr="' + (S.trang + 1) + '"' + (S.trang === soTr ? ' disabled' : '') + '>›</button>' +
      '</span>' +
      '<label class="tcth-trang">Số bản ghi/Trang ' +
      '<select id="selTrang">' + [20, 50, 100].map(function (n) {
        return '<option' + (n === S.soTrang ? ' selected' : '') + '>' + n + '</option>';
      }).join('') + '</select></label>';
    $$('#phanTrang [data-tr]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        S.trang = +b.getAttribute('data-tr');
        capNhat();
        $('#cardBang').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    $('#selTrang').addEventListener('change', function () {
      S.soTrang = +this.value; S.trang = 1; capNhat();
    });
  }

  /* ---- Màn chi tiết (ngăn kéo rộng)
     Người dùng 17/11/2026: *"khi click vào detail của 1 vụ việc/vụ án, 1 đối tượng cần hiển thị
     rộng hơn, các thông tin như ảnh đính kèm, ko link đến các object văn bản tố tụng, vụ việc vụ
     án nữa"*. Nên: ngăn kéo rộng gấp đôi, chia khối có tiêu đề, bày đủ trường của sổ tiếp nhận
     (Đ144, Đ146 BLTTHS) và KHÔNG còn nút bắc cầu sang nhóm khác. */
  function k(khoa, nhan, rong) { return { k: khoa, lb: nhan, rong: !!rong }; }
  var CHI_TIET_VU = [
    { nhom: 'Thông tin chung', o: [
      k('ma', 'Mã vụ việc/vụ án'), k('ten', 'Tên vụ việc, vụ án', true),
      k('ngayTiepNhan', 'Ngày tiếp nhận'), k('ngayXayRa', 'Thời gian xảy ra vụ việc'),
      k('nguonTin', 'Nguồn tin'), k('giaiDoan', 'Giai đoạn giải quyết'),
      k('trangThai', 'Trạng thái'), k('dangKyHoSo', 'Đăng ký hồ sơ nghiệp vụ'),
      k('ngayKhoiTo', 'Ngày khởi tố'), k('nguonKhoiTo', 'Nguồn khởi tố')] },
    { nhom: 'Nội dung vụ việc', o: [k('noiDung', 'Nội dung', true)] },
    { nhom: 'Tố giác, tin báo', o: [
      k('nguoiToGiac', 'Cá nhân, cơ quan tố giác'), k('dienThoaiToGiac', 'Số điện thoại'),
      k('doiTuongBiToGiac', 'Đối tượng bị tố giác', true)] },
    { nhom: 'Địa điểm xảy ra', o: [
      k('diaDiem', 'Tỉnh/TP'), k('diaDiemXa', 'Phường/Xã'),
      k('maDiaDiem', 'Mã định danh địa điểm')] },
    { nhom: 'Tội danh', o: [
      k('boLuat', 'Bộ luật Hình sự'), k('toiDanh', 'Tội danh (điều)', true),
      k('khoan', 'Khoản'), k('mucDo', 'Mức độ nghiêm trọng'), k('chuyenDe', 'Chuyên đề')] },
    { nhom: 'Đơn vị thụ lý', o: [
      k('tenDonVi', 'Đơn vị phụ trách', true), k('doi', 'Đội'),
      k('canBo', 'Cán bộ xử lý'), k('maCanBo', 'Số hiệu CAND'),
      k('soBiCan', 'Số bị can'), k('soVanBan', 'Số văn bản trong hồ sơ'),
      k('soTaiLieu', 'Số tài liệu')] }
  ];
  var CHI_TIET = {
    vuviec: CHI_TIET_VU, vuan: CHI_TIET_VU,
    doituong: [
      { nhom: 'Nhân thân', o: [
        k('maDoiTuong', 'Mã đối tượng'), k('hoTen', 'Họ và tên'), k('gioiTinh', 'Giới tính'),
        k('ngaySinh', 'Ngày sinh'), k('doTuoi', 'Độ tuổi hiện tại'),
        k('doTuoiHanhVi', 'Tuổi khi thực hiện hành vi'),
        k('cccd', 'Số CCCD/CMND'), k('hoChieu', 'Hộ chiếu'),
        k('quocTich', 'Quốc tịch'), k('danToc', 'Dân tộc')] },
      { nhom: 'Nơi cư trú', o: [
        k('queQuan', 'Quê quán (tỉnh/TP)'), k('queQuanXa', 'Quê quán (phường/xã)'),
        k('thuongTru', 'Thường trú', true), k('maThuongTru', 'Mã định danh thường trú'),
        k('noiOHienTai', 'Nơi ở hiện tại', true), k('maNoiO', 'Mã định danh nơi ở'),
        k('tamTru', 'Tạm trú', true), k('maTamTru', 'Mã định danh tạm trú')] },
      { nhom: 'Tội danh', o: [
        k('boLuat', 'Bộ luật Hình sự'), k('toiDanh', 'Tội danh (điều)', true),
        k('khoan', 'Khoản'), k('mucDo', 'Mức độ nghiêm trọng'), k('chuyenDe', 'Chuyên đề')] },
      { nhom: 'Ngăn chặn, cưỡng chế', o: [
        k('bpnc', 'Biện pháp ngăn chặn hiện tại'),
        k('trangThaiPheChuan', 'Trạng thái phê chuẩn của VKS'),
        k('noiTamGiam', 'Nơi tạm giam, tạm giữ', true),
        k('bpcc', 'Biện pháp cưỡng chế'), k('trangThaiTruyNa', 'Trạng thái truy nã')] },
      { nhom: 'Vụ việc, vụ án liên quan', o: [
        k('maHoSo', 'Mã vụ việc/vụ án'), k('tenHoSo', 'Tên vụ việc, vụ án', true),
        k('noiDungVu', 'Nội dung vụ việc', true),
        k('donViNgan', 'Đơn vị thụ lý'), k('canBo', 'Cán bộ xử lý')] }
    ]
  };
  function moNganKeo(r, loai) {
    var v = vt();
    S.dwRec = r; S.dwLoai = loai;
    var L = LOAI[loai];
    $('#dwTitle').textContent = L.nhan + ' · ' + (r[L.maK] || r.ma || '');
    if (v.mucXem === 'M2') {
      $('#dwBody').innerHTML = '<div class="note note--warn">' +
        'Vai trò <b>' + esc(v.chucVu) + '</b> ở <b>mức 2</b>: xem được danh sách, chưa được mở chi tiết hồ sơ. ' +
        'Liên hệ Thủ trưởng cơ quan điều tra nếu cần xem nội dung. <br><span class="t12">Căn cứ: ' + esc(v.canCu) + '</span></div>';
      $('#dwOpen').disabled = true;
      $('#dw').classList.add('show');
      return;
    }
    $('#dwOpen').disabled = false;
    var nhom = CHI_TIET[loai];
    if (!nhom) {
      nhom = [{ nhom: 'Thông tin chi tiết', o: L.cot
        .filter(function (x) { return x.kieu !== 'stt' && x.kieu !== 'due'; })
        .map(function (x) { return k(x.k, x.lb, x.kieu === 'wrap' || x.kieu === 'main'); }) }];
    }
    var than = nhom.map(function (g) {
      var o = g.o.filter(function (x) { return r[x.k] !== undefined; }).map(function (x) {
        var val = r[x.k];
        return '<div class="dwo' + (x.rong ? ' dwo--rong' : '') + '">' +
          '<span class="dwo__lb">' + esc(x.lb) + '</span>' +
          '<span class="dwo__v">' + esc(val === '' || val == null ? '—' : val) + '</span></div>';
      }).join('');
      if (!o) return '';
      return '<section class="dwk"><h3 class="dwk__t">' + esc(g.nhom) + '</h3>' +
        '<div class="dwk__g">' + o + '</div></section>';
    }).join('');
    var co = ['duLuan', 'bcdTW', 'bcdTinh', 'bangNhom', 'yeuToNN', 'khongGianMang', 'tinDungDen'];
    var nhanCo = { duLuan: 'Dư luận xã hội quan tâm', bcdTW: 'Ban chỉ đạo Trung ương',
      bcdTinh: 'Ban chỉ đạo Tỉnh, Thành phố', bangNhom: 'Băng nhóm, có tổ chức',
      yeuToNN: 'Có yếu tố nước ngoài', khongGianMang: 'Trên không gian mạng',
      tinDungDen: 'Liên quan tín dụng đen' };
    var dau = co.filter(function (x) { return r[x] === 'x'; })
      .map(function (x) { return '<span class="chipx">' + esc(nhanCo[x]) + '</span>'; }).join('');
    $('#dwBody').innerHTML =
      (r.hanChu && r.hanChu !== '—' ? '<div class="note' + (r.hanCls === 'due--err' ? ' note--err' :
        r.hanCls === 'due--warn' ? ' note--warn' : '') + '"><b>' + esc(r.hanChu) + '</b> — ' +
        esc(r.hanCanCu) + '</div>' : '') +
      (r.tiepNoiTinBao ? '<div class="note"><b>Một mã hồ sơ xuyên suốt (D-32).</b> ' +
        esc(r.tiepNoiTinBao) + '. Giai đoạn tin báo đã khép lại, hồ sơ đi tiếp ở nhóm Vụ án với ' +
        '<b>cùng mã</b> — không cấp mã mới.</div>' : '') +
      than +
      (dau ? '<section class="dwk"><h3 class="dwk__t">Dấu hiệu</h3><div class="dw-rel">' +
        dau + '</div></section>' : '');
    $('#dw').classList.add('show');
  }
  $$('#dw [data-dw-close]').forEach(function (b) {
    b.addEventListener('click', function () { $('#dw').classList.remove('show'); });
  });
  $('#dwOpen').addEventListener('click', function () {
    DS.toast('Bản mẫu: mở màn chi tiết hồ sơ ' + ((S.dwRec || {}).maHoSo || (S.dwRec || {}).ma || ''));
  });

  /* Ô tra cứu một dòng đã gỡ khỏi màn theo yêu cầu người dùng 14/11/2026.
     Tìm theo chữ nay dùng ô text của từng nhóm trong card "Thông tin tra cứu", như static. */

  /* ================================================================ 5. HỘP THOẠI */
  /* chọn nhiều giá trị */
  var mselKhoa = null, mselTam = [];
  function moChonNhieu(k) {
    var d = dinhNghia(S.loai, k);
    mselKhoa = k;
    mselTam = (S.dk[k] || []).slice();
    $('#mdChonTitle').textContent = d.lb;
    $('#mdChonTim').value = '';
    veChonNhieu('');
    $('#mdChon').classList.add('show');
    setTimeout(function () { $('#mdChonTim').focus(); }, 0);
  }
  function veChonNhieu(q) {
    var d = dinhNghia(S.loai, mselKhoa), fq = fold(q);
    var dm = danhMucCua(d).map(function (o) {
      return (typeof o === 'object') ? o : { v: o, t: o };
    }).filter(function (o) { return !q || fold(o.t).indexOf(fq) >= 0; });
    $('#mdChonList').innerHTML = dm.length ? dm.map(function (o) {
      return '<label class="chk"><input type="checkbox" value="' + esc(o.v) + '"' +
        (mselTam.indexOf(o.v) >= 0 ? ' checked' : '') + '>' + esc(o.t) + '</label>';
    }).join('') : '<span class="t12" style="color:var(--c-text-2)">Không có giá trị nào khớp</span>';
    $$('#mdChonList input').forEach(function (i) {
      i.addEventListener('change', function () {
        if (i.checked) { if (mselTam.indexOf(i.value) < 0) mselTam.push(i.value); }
        else mselTam = mselTam.filter(function (x) { return x !== i.value; });
      });
    });
  }
  $('#mdChonTim').addEventListener('input', function () { veChonNhieu(this.value); });
  $('#mdChonXoa').addEventListener('click', function () { mselTam = []; veChonNhieu($('#mdChonTim').value); });
  $('#mdChonOk').addEventListener('click', function () {
    if (mselTam.length) S.dk[mselKhoa] = mselTam.slice(); else delete S.dk[mselKhoa];
    if (mselKhoa === 'toiDanh') {
      var ok_k = danhMucCua(dinhNghia(S.loai, 'khoan'));
      if (S.dk.khoan && ok_k.indexOf(S.dk.khoan) < 0) delete S.dk.khoan;
      dongBoMucDo();
    }
    $('#mdChon').classList.remove('show');
    moKhuTheoDieuKien(); veKhuBar(); veLoc(); capNhat();
  });

  /* chọn cột */
  var tamCot = [];
  $('#btnCot').addEventListener('click', function () {
    tamCot = S.cot[S.loai].slice();
    veDSCot();
    $('#mdCot').classList.add('show');
  });
  function veDSCot() {
    var L = LOAI[S.loai];
    $('#mdCotList').innerHTML = L.cot.map(function (x) {
      var bat = x.kieu === 'stt';
      return '<label class="chk"><input type="checkbox" value="' + esc(x.k) + '"' +
        (tamCot.indexOf(x.k) >= 0 ? ' checked' : '') + (bat ? ' disabled' : '') + '>' + esc(x.lb) + '</label>';
    }).join('');
    $$('#mdCotList input').forEach(function (i) {
      i.addEventListener('change', function () {
        if (i.checked) { if (tamCot.indexOf(i.value) < 0) tamCot.push(i.value); }
        else tamCot = tamCot.filter(function (x) { return x !== i.value; });
      });
    });
  }
  $('#mdCotReset').addEventListener('click', function () { tamCot = LOAI[S.loai].macDinh.slice(); veDSCot(); });
  $('#mdCotOk').addEventListener('click', function () {
    var thuTu = LOAI[S.loai].cot.map(function (x) { return x.k; });
    S.cot[S.loai] = thuTu.filter(function (k) { return tamCot.indexOf(k) >= 0; });
    if (!S.cot[S.loai].length) S.cot[S.loai] = LOAI[S.loai].macDinh.slice();
    $('#mdCot').classList.remove('show');
    capNhat();
  });

  /* lưu bộ tra cứu */
  $('#btnLuu').addEventListener('click', function () {
    if (S.oDaChieu && window.__NL) {
      var nl = window.__NL;
      $('#mdLuuMo').textContent = 'Nhóm: Tra cứu đa chiều · ' +
        (nl.S.dk.length ? nl.S.dk.length + ' điều kiện đang áp dụng' : 'chưa đặt điều kiện nào') +
        ' · ' + so(nl.dem()) + ' kết quả';
    } else {
      var ks = Object.keys(S.dk);
      $('#mdLuuMo').textContent = 'Nhóm: ' + LOAI[S.loai].nhan + ' · ' +
        (ks.length ? ks.length + ' điều kiện đang áp dụng' : 'chưa đặt điều kiện nào');
    }
    $('#mdLuuTen').value = '';
    $('#mdLuu').classList.add('show');
    setTimeout(function () { $('#mdLuuTen').focus(); }, 0);
  });
  $('#mdLuuOk').addEventListener('click', function () {
    var ten = $('#mdLuuTen').value.trim();
    if (!ten) { DS.toast('Chưa nhập tên bộ tra cứu', true); return; }
    if (S.oDaChieu && window.__NL) {
      S.luu.push({ ten: ten, daChieu: true, chuThe: window.__NL.S.chuThe, dk: JSON.parse(JSON.stringify(window.__NL.S.dk)) });
    } else {
      S.luu.push({ ten: ten, loai: S.loai, dk: JSON.parse(JSON.stringify(S.dk)) });
    }
    $('#mdLuu').classList.remove('show');
    veLuu();
    DS.toast('Đã lưu bộ tra cứu “' + ten + '”');
  });
  function veLuu() {
    var b = $('#boxSaved');
    b.hidden = !S.luu.length;
    if (!S.luu.length) return;
    b.innerHTML = '<span class="t12" style="color:var(--text-2)">Bộ tra cứu đã lưu:</span>' +
      S.luu.map(function (x, i) {
        return '<span class="chipx">' + ic('pin', 'ic--14') + '<button type="button" data-luu="' + i + '">' +
          esc(x.ten) + '</button><button type="button" data-xoaluu="' + i + '" title="Xóa">✕</button></span>';
      }).join('');
    $$('#boxSaved [data-luu]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var x = S.luu[+bt.getAttribute('data-luu')];
        if (x.daChieu && window.__NL) {
          S.oChieu2 = false; S.oDaChieu = true; doiNgan(); veLoai();
          window.__NL.S.chuThe = x.chuThe;
          window.__NL.S.dk = JSON.parse(JSON.stringify(x.dk));
          window.__NL.S.daChon = true;
          window.__NL.ve();
          DS.toast('Đã nạp bộ tra cứu đa chiều “' + x.ten + '”');
          return;
        }
        S.oChieu2 = false; S.oDaChieu = false;
        S.loai = x.loai; S.dk = JSON.parse(JSON.stringify(x.dk)); dongBoMucDo();
        veTatCa(); DS.toast('Đã nạp bộ tra cứu “' + x.ten + '”');
      });
    });
    $$('#boxSaved [data-xoaluu]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        S.luu.splice(+bt.getAttribute('data-xoaluu'), 1); veLuu();
      });
    });
  }

  $('#btnXoaLoc').addEventListener('click', function () {
    S.dk = {}; S.tuKhoan = false; S.trang = 1;
    S.khuMo[S.loai] = {};
    veKhuBar(); veLoc(); capNhat();
  });
  $('#btnTraCuu').addEventListener('click', function () {
    capNhat();
    DS.toast('Đã tra cứu lại — dữ liệu lấy theo thời gian thực');
  });
  $('#btnXuat').addEventListener('click', function () {
    var n = (S.oDaChieu && window.__NL) ? window.__NL.dem() : ketQua().length;
    DS.toast('Bản mẫu: kết xuất ' + so(n) + ' dòng ra tệp Excel (có đóng dấu phạm vi dữ liệu và người kết xuất)');
  });

  /* ================================================================ 6. CHIỀU 2 – ĐƠN VỊ, CÁN BỘ */
  function canBoTrongPham() {
    var v = vt();
    return D.canBo.filter(function (cb) {
      if (v.he && cb.he !== v.he) return false;
      var l = v.loc;
      if (l.tinh && cb.tinh !== l.tinh) return false;
      if (l.donVi && !thuocDV(cb.donVi, l.donVi)) return false;
      if (l.doi && cb.doi !== l.doi) return false;
      return true;
    });
  }
  /* ================================================================ 6b. CÂY ĐƠN VỊ
     Lãnh đạo Bộ nhìn thấy C01, C03, C04…; mở một cục ra là các phòng cấp tỉnh trực thuộc,
     mở tiếp là công an cấp xã (CAND 3 cấp – TT 11/2025 Đ24). Số của một dòng là số CỘNG DỒN
     của cả nhánh dưới nó khi bật "Cộng dồn đơn vị trực thuộc". */
  var DVCON = {};
  D.donVi.forEach(function (d) {
    if (d.cha) { (DVCON[d.cha] = DVCON[d.cha] || []).push(d.ma); }
  });
  function dvTrongPham(ma) {
    var v = vt(), d = DVMAP[ma], l = v.loc;
    if (!d) return false;
    if (v.he && d.he !== v.he) return false;
    if (l.tinh) return d.tinh === l.tinh;
    if (l.donVi) return thuocDV(ma, l.donVi);
    return true;
  }
  /* Tập đơn vị nhìn thấy = đơn vị có cán bộ trong phạm vi + các cấp trên còn trong phạm vi */
  function dvThay() {
    var thay = {};
    canBoTrongPham().forEach(function (cb) {
      var cur = cb.donVi, i = 0;
      while (cur && i < 6) {
        if (!dvTrongPham(cur)) break;
        thay[cur] = 1; cur = (DVMAP[cur] || {}).cha; i++;
      }
    });
    return thay;
  }
  function dvGoc() {
    var thay = dvThay();
    return Object.keys(thay).filter(function (ma) {
      var cha = (DVMAP[ma] || {}).cha;
      return !cha || !thay[cha];
    }).sort(function (a, b) { return DVMAP[a].ten.localeCompare(DVMAP[b].ten, 'vi'); });
  }
  function dvCon(ma, thay) {
    return (DVCON[ma] || []).filter(function (x) { return thay[x]; })
      .sort(function (a, b) { return DVMAP[a].ten.localeCompare(DVMAP[b].ten, 'vi'); });
  }
  function moDV(ma, muc) {
    return S.mo2[ma] === undefined ? (muc === 0) : !!S.mo2[ma];
  }

  /* ---- Bộ lọc. Tab Đơn vị mở đầu bằng ô ĐƠN VỊ (chọn được nhiều, theo cây tổ chức);
     tab Cán bộ chọn đơn vị trước rồi chọn cán bộ thuộc đơn vị đó. */
  var LOC2_DV = [
    f('donVi', 'Đơn vị (bắt buộc)', 'dv'),
    f('gomTT', 'Cộng dồn số liệu của đơn vị trực thuộc', 'chk'),
    f('tuNgay', 'Từ ngày', 'dtu'),
    f('denNgay', 'Đến ngày', 'dden')
  ];
  /* Tab Cán bộ rút gọn theo yêu cầu 16/11/2026: chỉ còn chọn đơn vị → chọn cán bộ của đơn vị
     đó → khoảng ngày. Các ô lọc phụ (tìm nhanh, nhóm cán bộ, đội, chức danh, chức vụ, ngạch,
     vi phạm kỷ luật) đã bỏ; chức danh và chức vụ vẫn là CỘT trên bảng. */
  var LOC2_CB = [
    f('donVi', 'Đơn vị (bắt buộc)', 'dv'),
    f('canBo', 'Cán bộ thuộc đơn vị', 'cb'),
    f('tuNgay', 'Từ ngày', 'dtu'),
    f('denNgay', 'Đến ngày', 'dden')
  ];
  var LOC2_LD = [
    f('donVi', 'Đơn vị (bắt buộc)', 'dv'),
    f('tuNgay', 'Từ ngày', 'dtu'),
    f('denNgay', 'Đến ngày', 'dden')
  ];
  function loc2() {
    return S.cd2 === 'donvi' ? LOC2_DV : S.cd2 === 'lanhdao' ? LOC2_LD : LOC2_CB;
  }
  function dk2() {
    return S.cd2 === 'donvi' ? S.dk2 : S.cd2 === 'lanhdao' ? S.dk2ld : S.dk2cb;
  }
  function dvDaChon() { var v = dk2().donVi; return (v instanceof Array) ? v : []; }
  function nhanDV() {
    var ds = dvDaChon();
    if (!ds.length) return 'Tất cả đơn vị trong phạm vi';
    if (ds.length === 1) return (DVMAP[ds[0]] || {}).ten || ds[0];
    return ds.length + ' đơn vị đã chọn';
  }
  /* Cán bộ chọn được = cán bộ trong phạm vi, thuộc đơn vị đang chọn (gồm cả cấp dưới) */
  function cbChonDuoc() {
    var ds = dvDaChon();
    return canBoTrongPham().filter(function (cb) {
      if (!ds.length) return true;
      for (var i = 0; i < ds.length; i++) if (thuocDV(cb.donVi, ds[i])) return true;
      return false;
    }).sort(function (a, b) { return a.hoTen.localeCompare(b.hoTen, 'vi'); });
  }

  function veLoc2() {
    var dk = dk2();
    var o = '', chk = '', L = loc2();
    for (var i = 0; i < L.length; i++) {
      var d = L[i], sau = L[i + 1];
      if (d.t === 'chk') { chk += o2(d, dk); continue; }
      if (d.t === 'dtu' && sau && sau.t === 'dden') {
        o += '<div class="fld-cap">' + o2(d, dk) + o2(sau, dk) + '</div>'; i++; continue;
      }
      o += o2(d, dk);
    }
    $('#loc2').innerHTML = '<div class="grid">' + o + '</div>' +
      (chk ? '<div class="chk-dai">' + chk + '</div>' : '');
    if (window.DS) DS.wire($('#loc2'));
    var btn = $('#loc2 [data-dv]');
    if (btn) btn.addEventListener('click', function (e) { e.preventDefault(); moChonDV(); });
    $$('#loc2 [data-f2]').forEach(function (el) {
      var ev = (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date')
        ? 'change' : 'input';
      el.addEventListener(ev, function () {
        var k = el.getAttribute('data-f2');
        var val = el.type === 'checkbox' ? (el.checked ? 'x' : '') : el.value.trim();
        if (val === '') delete dk2()[k]; else dk2()[k] = val;
        if (ev === 'change') veChieu2(); else { clearTimeout(_t); _t = setTimeout(veChieu2, 250); }
      });
    });
  }
  function o2(d, dk) {
    var v = dk[d.k] || '';
    if (d.t === 'dv') {
      return '<label class="fld fld--msel fld--buoc is-float s2">' +
        '<button type="button" class="fld__ctl fld__ctl--msel" data-dv="1" id="btnDV">' +
        esc(nhanDV()) + '</button>' +
        '<span class="fld__lb">' + esc(d.lb) + '</span></label>';
    }
    if (d.t === 'cb') {
      var ds = cbChonDuoc();
      var ops = ds.map(function (x) {
        return '<option value="' + esc(x.hoTen) + '"' + (v === x.hoTen ? ' selected' : '') + '>' +
          esc(x.hoTen + ' – ' + x.maCanBo + ' – ' + x.donViNgan) + '</option>';
      }).join('');
      return '<label class="fld s2"><select class="fld__ctl" data-f2="' + d.k + '">' +
        '<option value="">Tất cả cán bộ của đơn vị đã chọn (' + ds.length + ')</option>' + ops +
        '</select><span class="fld__lb">' + esc(d.lb) + '</span></label>';
    }
    if (d.t === 'chk') {
      return '<label class="chk"><input type="checkbox" data-f2="' + d.k + '"' +
        (v ? ' checked' : '') + '>' + esc(d.lb) + '</label>';
    }
    if (d.t === 'dtu' || d.t === 'dden') {
      return '<label class="fld is-float"><input class="fld__ctl" type="date" data-f2="' + d.k +
        '" value="' + esc(v) + '"><span class="fld__lb">' + esc(d.lb) + '</span></label>';
    }
    if (d.t === 'sel') {
      var ops2 = (d.dm || []).map(function (x) {
        var val = (typeof x === 'object') ? x.v : x, txt = (typeof x === 'object') ? x.t : x;
        return '<option value="' + esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') +
          '>' + esc(txt) + '</option>';
      }).join('');
      return '<label class="fld"><select class="fld__ctl" data-f2="' + d.k + '">' +
        '<option value=""></option>' + ops2 + '</select><span class="fld__lb">' +
        esc(d.lb) + '</span></label>';
    }
    return '<label class="fld"><input class="fld__ctl" data-f2="' + d.k + '" value="' + esc(v) +
      '"><span class="fld__lb" title="' + esc(d.lb) + '">' + esc(d.lb) + '</span></label>';
  }

  /* ---- Hộp thoại chọn đơn vị theo cây */
  var _dvTam = [];
  function moChonDV() {
    _dvTam = dvDaChon().slice();
    $('#mdDVTim').value = '';
    veChonDV('');
    $('#mdDV').classList.add('show');
  }
  function veChonDV(q) {
    var thay = dvThay(), qq = fold(q || ''), h = '';
    function duyet(ma, muc) {
      var d = DVMAP[ma], hop = !qq || fold(d.ten + ' ' + ma).indexOf(qq) >= 0;
      var con = dvCon(ma, thay), hcon = '';
      con.forEach(function (x) { hcon += duyet(x, muc + 1); });
      if (!hop && !hcon) return '';
      return '<label class="dvcay__r" style="padding-left:' + (muc * 20) + 'px">' +
        '<input type="checkbox" value="' + esc(ma) + '"' +
        (_dvTam.indexOf(ma) >= 0 ? ' checked' : '') + '>' +
        '<span class="dvcay__t">' + esc(d.ten) + '</span>' +
        '<span class="dvcay__m">' + esc(ma) + '</span></label>' + hcon;
    }
    dvGoc().forEach(function (ma) { h += duyet(ma, 0); });
    $('#mdDVList').innerHTML = h || '<div class="t13 muted">Không có đơn vị nào khớp</div>';
    $$('#mdDVList input').forEach(function (el) {
      el.addEventListener('change', function () {
        var ma = el.value, i = _dvTam.indexOf(ma);
        if (el.checked) { if (i < 0) _dvTam.push(ma); } else if (i >= 0) _dvTam.splice(i, 1);
      });
    });
  }
  $('#mdDVTim').addEventListener('input', function () { veChonDV(this.value); });
  $('#mdDVXoa').addEventListener('click', function () { _dvTam = []; veChonDV($('#mdDVTim').value); });
  $('#mdDVOk').addEventListener('click', function () {
    var dk = dk2();
    if (_dvTam.length) dk.donVi = _dvTam.slice(); else delete dk.donVi;
    /* cán bộ đã chọn mà không còn thuộc đơn vị đang chọn thì bỏ */
    if (dk.canBo && !cbChonDuoc().filter(function (x) { return x.hoTen === dk.canBo; }).length) {
      delete dk.canBo;
    }
    $('#mdDV').classList.remove('show');
    veLoc2(); veChieu2();
  });
  $$('#mdDV [data-close]').forEach(function (b) {
    b.addEventListener('click', function () { $('#mdDV').classList.remove('show'); });
  });

  /* ---- Lọc cán bộ (khoảng ngày lọc ở mức LƯỢT, không lọc ở đây) */
  function locCanBo() {
    var ds = canBoTrongPham(), dk = dk2(), chon = dvDaChon(), k;
    if (chon.length) {
      ds = ds.filter(function (r) {
        for (var i = 0; i < chon.length; i++) {
          if (dk.gomTT ? thuocDV(r.donVi, chon[i]) : r.donVi === chon[i]) return true;
        }
        return false;
      });
    }
    if (dk.canBo) ds = ds.filter(function (r) { return r.hoTen === dk.canBo; });
    for (k in dk) {
      if (k === 'donVi' || k === 'canBo' || k === 'gomTT' || k === 'tuNgay' || k === 'denNgay') continue;
      var d = loc2().filter(function (x) { return x.k === k; })[0]; if (!d) continue;
      var v = dk[k];
      ds = ds.filter(function (r) { return khop(r, d, v); });
    }
    return ds;
  }

  /* ---- Chỉ số: cộng từ danh sách LƯỢT PHÂN CÔNG trong khoảng ngày đã chọn.
     Mốc là NGÀY PHÂN CÔNG THỤ LÝ hồ sơ – [Đề xuất] Q-242. */
  function trongKhoang(ng) {
    var dk = dk2(), x = dnum(ng);
    if (dk.tuNgay && x < dnum(dk.tuNgay)) return false;
    if (dk.denNgay && x > dnum(dk.denNgay)) return false;
    return true;
  }
  var KHOA_SO = ['vv', 'vv_chinh', 'vv_tl', 'vv_tk', 'vv_qh', 'vv_dk', 'vv_tdc',
    'va', 'va_chinh', 'va_tl', 'va_tk', 'va_qh', 'va_dk', 'va_tdc', 'va_dc', 'va_dtl', 'va_dtbs',
    'bcdx', 'khoiTo', 'khongKhoiTo', 'truyTo', 'daPheDuyet', 'daKy', 'choDuyet', 'duyetQuaHan'];
  function soRong() {
    var o = {}, i;
    for (i = 0; i < KHOA_SO.length; i++) o[KHOA_SO[i]] = 0;
    return o;
  }
  function congVao(o, cs) {
    for (var i = 0; i < KHOA_SO.length; i++) o[KHOA_SO[i]] += cs[KHOA_SO[i]];
    return o;
  }
  function chiSo(cb) {
    var o = soRong();
    (cb.luot || []).forEach(function (x) {
      if (!trongKhoang(x[0])) return;
      var la = x[1] === 1, vt2 = x[2], co = x[3];
      var p = la ? 'va' : 'vv';
      o[p]++;
      o[p + (vt2 === 0 ? '_chinh' : vt2 === 1 ? '_tl' : '_tk')]++;
      if (co & 2) o[p + '_dk']++;
      if (co & 4) o[p + '_tdc']++;
      if (la) {
        if (co & 64) o.va_qh++;
        if (co & 8) o.va_dc++;
        if (co & 16) o.va_dtl++;
        if (co & 32) o.va_dtbs++;
        if (co & 512) o.truyTo++;
      } else {
        if (co & 1) o.vv_qh++;
        if (co & 128) o.khoiTo++;
        if (co & 256) o.khongKhoiTo++;
      }
      o.bcdx += x[4];
    });
    (cb.luotKy || []).forEach(function (x) {
      if (!trongKhoang(x[0])) return;
      o[['daPheDuyet', 'daKy', 'choDuyet', 'duyetQuaHan'][x[1]]]++;
    });
    return o;
  }
  function hangCanBo(cb) {
    var o = chiSo(cb), k;
    for (k in cb) if (k !== 'luot' && k !== 'luotKy') o[k] = cb[k];
    return o;
  }
  /* Dựng danh sách dòng của cây đơn vị theo trạng thái mở, số là cộng dồn cả nhánh */
  function cayDonVi(ds) {
    var theo = {}, gom = !!dk2().gomTT, thay = dvThay(), out = [];
    ds.forEach(function (cb) { (theo[cb.donVi] = theo[cb.donVi] || []).push(cb); });
    function so1(ma, caNhanh) {
      var o = soRong(); o.soCanBo = 0; o.soViPham = 0;
      (function duyet(x) {
        (theo[x] || []).forEach(function (cb) {
          congVao(o, chiSo(cb)); o.soCanBo++;
          if (cb.viPham === 'Có') o.soViPham++;
        });
        if (caNhanh) dvCon(x, thay).forEach(duyet);
      })(ma);
      return o;
    }
    function duyet(ma, muc) {
      var con = dvCon(ma, thay);
      var r = so1(ma, gom);
      r.maDonVi = ma; r.tenDonVi = DVMAP[ma].ten; r.nganDonVi = DVMAP[ma].ngan;
      r.muc = muc; r.coCon = con.length > 0; r.mo = moDV(ma, muc);
      out.push(r);
      if (r.mo) con.forEach(function (x) { duyet(x, muc + 1); });
    }
    var goc = dvDaChon();
    if (!goc.length) goc = dvGoc();
    goc.forEach(function (ma) { if (DVMAP[ma]) duyet(ma, 0); });
    return out;
  }

  /* Một lãnh đạo phụ trách đơn vị của mình và mọi đơn vị cấp dưới. */
  function hangLanhDao(ds) {
    var thay = dvThay(), theo = {};
    canBoTrongPham().forEach(function (cb) { (theo[cb.donVi] = theo[cb.donVi] || []).push(cb); });
    return ds.filter(function (cb) { return cb.laLanhDao; }).map(function (ld) {
      var o = soRong(), k;
      o.soCanBo = 0; o.soDonVi = 0;
      Object.keys(thay).forEach(function (ma) {
        if (!thuocDV(ma, ld.donVi)) return;
        o.soDonVi++;
        (theo[ma] || []).forEach(function (cb) { congVao(o, chiSo(cb)); o.soCanBo++; });
      });
      var ky = chiSo(ld);
      ['daPheDuyet', 'daKy', 'choDuyet', 'duyetQuaHan'].forEach(function (x) { o[x] = ky[x]; });
      for (k in ld) if (k !== 'luot' && k !== 'luotKy') o[k] = ld[k];
      return o;
    }).sort(function (a, b) { return b.soCanBo - a.soCanBo; });
  }

  /* Danh sách vụ của một cán bộ: mỗi lượt phân công trỏ về đúng một hồ sơ có thật. */
  var HS_MA = { vuviec: {}, vuan: {} };
  ['vuviec', 'vuan'].forEach(function (lo) {
    D.banGhi[lo].forEach(function (r) { if (!HS_MA[lo][r.ma]) HS_MA[lo][r.ma] = r; });
  });
  var NHAN_VAI = ['Thụ lý chính', 'Thụ lý', 'Thư ký tổng hợp'];
  function dsVuCua(hoTen) {
    var cb = D.canBo.filter(function (x) { return x.hoTen === hoTen; })[0];
    if (!cb) return [];
    var out = [];
    (cb.luot || []).forEach(function (x) {
      if (!trongKhoang(x[0])) return;
      var lo = x[1] === 1 ? 'vuan' : 'vuviec', r = HS_MA[lo][x[5]];
      if (!r) return;
      var o = {}, k;
      for (k in r) o[k] = r[k];
      o.nhanLoai = (lo === 'vuan' ? 'Vụ án' : 'Vụ việc');
      o.nhanVai = NHAN_VAI[x[2]];
      o.ngayPhanCong = x[0];
      o.loaiNhom = lo;
      out.push(o);
    });
    return out.sort(function (a, b) { return dnum(b.ngayPhanCong) - dnum(a.ngayPhanCong); });
  }

  function nhomCotHienTai() {
    return S.cd2 === 'donvi' ? NHOM_COT_DV : S.cd2 === 'lanhdao' ? NHOM_COT_LD : NHOM_COT;
  }
  function nhomBat() { return S.nhom[S.cd2] || (S.nhom[S.cd2] = {}); }
  function veNhomCot() {
    $('#boxNhomCot').innerHTML = '<span class="t12 tcth-bar__n">Khối cột</span>' +
      nhomCotHienTai().filter(function (g) { return !g.luon; }).map(function (g) {
        return '<button class="btn btn--tiny' + (nhomBat()[g.id] ? ' is-on' : '') +
          '" type="button" data-g="' + g.id + '">' + esc(g.lb) + '</button>';
      }).join('');
    $$('#boxNhomCot [data-g]').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = b.getAttribute('data-g');
        nhomBat()[g] = !nhomBat()[g]; veNhomCot(); veChieu2();
      });
    });
  }
  function veCayNut() {
    var box = $('#boxCay');
    box.hidden = (S.cd2 !== 'donvi');
    if (box.hidden) return;
    box.innerHTML = '<button class="btn btn--tiny" type="button" data-cay="mo">Mở hết cây</button>' +
      '<button class="btn btn--tiny" type="button" data-cay="thu">Thu về cấp trên</button>';
    $$('#boxCay [data-cay]').forEach(function (b) {
      b.addEventListener('click', function () {
        var mo = b.getAttribute('data-cay') === 'mo';
        S.mo2 = {};
        if (mo) D.donVi.forEach(function (d) { S.mo2[d.ma] = true; });
        else D.donVi.forEach(function (d) { S.mo2[d.ma] = false; });
        veChieu2();
      });
    });
  }

  function canhBao(n, ten) {
    return (n ? '<span class="dsh-num--err">' + so(n) + '</span>' : '0') + ' ' + esc(ten);
  }
  function oSo(val, kieu, cl) {
    if (kieu === 'numx') {
      return '<td class="num' + cl + '">' + (val ? '<span class="dsh-num--err">' + so(val) +
        '</span>' : '<span class="z">–</span>') + '</td>';
    }
    var to = (kieu === 'to') ? ' s-to' : '';
    return '<td class="num' + to + cl + (!val ? ' z' : '') + '">' + (val ? so(val) : '–') + '</td>';
  }

  /* Ba chiều nhìn, mỗi chiều bấm xuống được một tầng (yêu cầu người dùng 17/11/2026):
       Đơn vị  → bấm một đơn vị  → KPI từng cán bộ của đơn vị đó
       Cán bộ  → bấm một cán bộ  → danh sách vụ việc, vụ án người đó đang thụ lý
       Lãnh đạo → bấm một lãnh đạo → cây đơn vị người đó phụ trách */
  function veChieu2() {
    var v = vt();
    $('#bKhoa').hidden = v.cheDo2;
    $('#bNoiDung').hidden = !v.cheDo2;
    if (!v.cheDo2) {
      $('#bKhoaMsg').innerHTML = 'Vai trò <b>' + esc(v.chucVu) + '</b> chưa được mở mục này. ' +
        '[Đề xuất] chỉ mở từ cấp Đội trưởng trở lên — Q-235.';
      return;
    }
    if (S.cd2 !== 'canbo') S.dsVu = '';
    if (S.dsVu) { veDsVu(); return; }
    $('#boxQuay').hidden = true;
    $('#cardLoc2').hidden = false;
    $('#boxNhomCot').hidden = false;
    veCayNut();
    var laDV = S.cd2 === 'donvi', laLD = S.cd2 === 'lanhdao';
    var ds = locCanBo();
    var rows = laDV ? cayDonVi(ds) : laLD ? hangLanhDao(ds) : ds.map(hangCanBo);
    var nhom = nhomCotHienTai().filter(function (g) { return g.luon || nhomBat()[g.id]; });
    var cols = [];
    nhom.forEach(function (g) { cols = cols.concat(g.cot); });

    /* Tổng cộng: luôn cộng theo CÁN BỘ nên cây nhiều cấp hay lãnh đạo lồng nhau
       cũng không cộng trùng. */
    var tong = soRong(); tong.soCanBo = ds.length; tong.soViPham = 0; tong.soDonVi = 0;
    ds.forEach(function (cb) {
      congVao(tong, chiSo(cb));
      if (cb.viPham === 'Có') tong.soViPham++;
    });
    if (laLD) {
      tong.soDonVi = Object.keys(dvThay()).length;
      tong.soCanBo = ds.length;
      tong.daPheDuyet = 0; tong.daKy = 0; tong.choDuyet = 0; tong.duyetQuaHan = 0;
      rows.forEach(function (r) {
        tong.daPheDuyet += r.daPheDuyet; tong.daKy += r.daKy;
        tong.choDuyet += r.choDuyet; tong.duyetQuaHan += r.duyetQuaHan;
      });
    }

    var the1 = laDV ? { n: rows.length, t: 'Đơn vị trên bảng', s: esc(so(ds.length) + ' cán bộ trong phạm vi') }
      : laLD ? { n: rows.length, t: 'Lãnh đạo trên bảng', s: esc(so(tong.soDonVi) + ' đơn vị trong phạm vi') }
      : { n: ds.length, t: 'Cán bộ trên bảng', s: 'Lãnh đạo và cán bộ điều tra' };
    veThe2([
      the1,
      { n: tong.vv, t: 'Vụ việc',
        s: so(tong.vv_chinh) + ' thụ lý chính · ' + canhBao(tong.vv_qh, 'quá hạn tin báo') },
      { n: tong.va, t: 'Vụ án',
        s: so(tong.va_chinh) + ' thụ lý chính · ' + canhBao(tong.va_qh, 'quá hạn điều tra') },
      laLD ? { n: tong.daKy, t: 'Văn bản đã ký số',
               s: so(tong.daPheDuyet) + ' đã phê duyệt · ' + canhBao(tong.duyetQuaHan, 'duyệt quá hạn') }
           : { n: tong.bcdx, t: 'Báo cáo đề xuất', s: 'Tổng số báo cáo đã lập trong kỳ' }
    ]);

    /* đầu bảng hai tầng: tầng trên là tên khối, tầng dưới là tên cột */
    var soDinh = laDV ? 1 : 2;
    var h1 = '<tr><th class="c st st0" rowspan="2">STT</th>', h2 = '<tr>';
    var iSt = 1;
    nhom.forEach(function (g) {
      if (g.phang) {
        g.cot.forEach(function (x) {
          var st = iSt <= soDinh ? ' st st' + iSt : '';
          iSt++;
          h1 += '<th rowspan="2" class="' + (x.kieu === 'num' ? 'num' : 'col-main') + st + '">' +
            esc(x.lb) + '</th>';
        });
        return;
      }
      h1 += '<th class="grp" colspan="' + g.cot.length + '">' + esc(g.lb) + '</th>';
      g.cot.forEach(function (x, j) {
        h2 += '<th class="num' + (j === 0 ? ' grp-dau s-to' : '') + '">' + esc(x.lb) + '</th>';
      });
    });
    $('#bang2').className = 'tbl ' + (laDV ? 'tb-dv' : 'tb-cb');
    $('#bang2 thead').innerHTML = h1 + '</tr>' + h2 + '</tr>';

    var dauKhoi = {};
    nhom.forEach(function (g) { if (!g.phang) dauKhoi[g.cot[0].k] = 1; });
    $('#bang2 tbody').innerHTML = rows.length ? rows.map(function (r, idx) {
      var iC = 1;
      return '<tr' + (laDV && r.muc === 0 ? ' class="dv-goc"' : '') + '>' +
        '<td class="c st st0">' + (idx + 1) + '</td>' + cols.map(function (x) {
        var val = r[x.k], cl = dauKhoi[x.k] ? ' grp-dau' : '';
        var st = '';
        if (x.kieu === 'cay' || x.kieu === 'main' || (!laDV && iC <= 2)) {
          if (iC <= soDinh) st = ' st st' + iC;
          iC++;
        } else if (x.kieu === 'num' && iC <= 2 && !dauKhoi[x.k] && x.k === 'soCanBo') { iC++; }
        if (x.kieu === 'cay') {
          return '<td class="col-main' + st + '"><div class="dvo" style="padding-left:' +
            (r.muc * 18) + 'px">' +
            (r.coCon ? '<button class="dvo__x" type="button" data-mo="' + esc(r.maDonVi) +
              '" title="' + (r.mo ? 'Thu gọn' : 'Mở đơn vị trực thuộc') + '">' +
              ic(r.mo ? 'chev-down' : 'chev-right', 'ic--14') +
              '</button>' : '<span class="dvo__x dvo__x--trong"></span>') +
            '<button class="dvo__t dvo__t--nut" type="button" data-kpi="' + esc(r.maDonVi) +
            '" title="Xem KPI từng cán bộ của ' + esc(r.tenDonVi) + '">' + esc(r.tenDonVi) +
            '<span class="dvo__m">' + esc(r.maDonVi) + '</span></button></div></td>';
        }
        if (x.kieu === 'num' || x.kieu === 'numx' || x.kieu === 'to') return oSo(val, x.kieu, cl);
        if (x.kieu === 'main') {
          var nut = laLD ? ' data-dv-ld="' + esc(r.donVi) + '"' :
            (!laDV ? ' data-dsvu="' + esc(r.hoTen) + '"' : '');
          var goi = laLD ? 'Xem các đơn vị do đồng chí phụ trách'
            : 'Xem danh sách vụ việc, vụ án đang thụ lý';
          return '<td class="col-main' + st + '">' + (nut
            ? '<button class="o-nut" type="button"' + nut + ' title="' + goi + '">' +
              esc(val) + '</button>'
            : '<div class="clamp" title="' + esc(val) + '">' + esc(val) + '</div>') + '</td>';
        }
        if (x.kieu === 'wrap') return '<td class="wrap" title="' + esc(val || '') +
          '"><div class="clamp">' + esc(val || '—') + '</div></td>';
        if (x.k === 'viPham' || x.k === 'biKhoiTo') {
          return '<td>' + (val === 'Có' ? '<span class="badge badge--err">Có</span>' :
            '<span class="z">Không</span>') + '</td>';
        }
        return '<td class="' + st.replace(/^ /, '') + '">' +
          esc(val == null || val === '' ? '—' : val) + '</td>';
      }).join('') + '</tr>';
    }).join('') : '<tr class="empty"><td colspan="' + (cols.length + 1) +
      '">Chưa có dữ liệu phù hợp điều kiện lọc</td></tr>';

    /* hàng Tổng cộng */
    $('#bang2 tfoot').innerHTML = rows.length ? '<tr><td class="c st st0">Σ</td>' +
      cols.map(function (x, j) {
        var cl = dauKhoi[x.k] ? ' grp-dau' : '';
        if (j === 0) return '<td class="col-main st st1"><b>Tổng cộng</b></td>';
        if (x.kieu === 'num' || x.kieu === 'numx' || x.kieu === 'to') {
          return oSo(tong[x.k], x.kieu === 'numx' ? 'numx' : 'to', cl);
        }
        return '<td' + (!laDV && j <= 2 ? ' class="st st' + (j + 1) + '"' : '') + '></td>';
      }).join('') + '</tr>' : '';

    $$('#bang2 [data-mo]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ma = b.getAttribute('data-mo');
        var dang = S.mo2[ma] === undefined
          ? (b.parentNode.parentNode.parentNode.className.indexOf('dv-goc') >= 0) : S.mo2[ma];
        S.mo2[ma] = !dang;
        veChieu2();
      });
    });
    /* bấm tên đơn vị → KPI từng cán bộ của đơn vị đó */
    $$('#bang2 [data-kpi]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ma = b.getAttribute('data-kpi');
        S.cd2 = 'canbo'; S.dsVu = '';
        S.dk2cb = { donVi: [ma], tuNgay: S.dk2.tuNgay, denNgay: S.dk2.denNgay };
        if (!S.dk2cb.tuNgay) delete S.dk2cb.tuNgay;
        if (!S.dk2cb.denNgay) delete S.dk2cb.denNgay;
        doiTabChieu2('canbo');
        DS.toast('KPI từng cán bộ của ' + ((DVMAP[ma] || {}).ten || ma));
      });
    });
    /* bấm tên lãnh đạo → cây đơn vị người đó phụ trách */
    $$('#bang2 [data-dv-ld]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ma = b.getAttribute('data-dv-ld');
        S.cd2 = 'donvi';
        S.dk2 = { gomTT: 'x', donVi: [ma], tuNgay: S.dk2ld.tuNgay, denNgay: S.dk2ld.denNgay };
        if (!S.dk2.tuNgay) delete S.dk2.tuNgay;
        if (!S.dk2.denNgay) delete S.dk2.denNgay;
        doiTabChieu2('donvi');
        DS.toast('Các đơn vị do đồng chí phụ trách: ' + ((DVMAP[ma] || {}).ten || ma));
      });
    });
    /* bấm tên cán bộ → danh sách vụ */
    $$('#bang2 [data-dsvu]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.dsVu = b.getAttribute('data-dsvu');
        veChieu2();
      });
    });

    var dk = dk2();
    $('#bang2Dem').innerHTML = '<b>' + so(rows.length) + '</b> ' +
      (laDV ? 'đơn vị' : laLD ? 'lãnh đạo' : 'cán bộ') +
      (dvDaChon().length ? ' · ' + esc(nhanDV()) : '') +
      (dk.canBo ? ' · ' + esc(dk.canBo) : '') + ' · ' + esc(nhanKy());
    $('#bang2Foot').innerHTML = 'Khoảng ngày tính theo <b>ngày phân công thụ lý hồ sơ</b> ' +
      '[Đề xuất – Q-242]. Số liệu chưa loại trừ nguyên nhân khách quan (R-16), dùng để rà soát. ' +
      (laDV
        ? 'Bấm tên đơn vị để xem <b>KPI từng cán bộ</b>. Dòng của một đơn vị là số <b>cộng dồn cả nhánh dưới nó</b> khi bật “Cộng dồn đơn vị trực thuộc”; hàng Tổng cộng cộng theo cán bộ nên không cộng trùng.'
        : laLD
          ? 'Bấm tên lãnh đạo để xem <b>các đơn vị đồng chí phụ trách</b>. Số vụ việc, vụ án là của toàn bộ đơn vị cấp dưới; số ký số, phê duyệt là của riêng người đó [Đề xuất – slide tr.18].'
          : 'Bấm tên cán bộ để xem <b>danh sách vụ việc, vụ án</b> người đó thụ lý. Vụ đã đổi Điều tra viên tính cho người đang thụ lý [Đề xuất – Q-233].');
  }

  function veThe2(ds) {
    $('#boxTile2').innerHTML = ds.map(function (x) {
      /* số lớn để nguyên màu chữ: cái cần tô đỏ là con số chậm muộn ở dòng dưới, không phải tổng */
      return '<div class="blv-tile tq-still"><div class="blv-tile__top">' +
        '<span class="blv-tile__n">' + so(x.n) + '</span><span class="blv-tile__t">' +
        esc(x.t) + '</span></div><span class="blv-tile__s">' + x.s + '</span></div>';
    }).join('');
  }
  function nhanKy() {
    var dk = dk2();
    return (dk.tuNgay || dk.denNgay)
      ? ('từ ' + (dk.tuNgay ? ngayVN(dk.tuNgay) : 'đầu kỳ') + ' đến ' +
         (dk.denNgay ? ngayVN(dk.denNgay) : 'nay'))
      : 'toàn bộ thời gian';
  }
  function doiTabChieu2(cd) {
    $$('#boxCheDo2 .tab').forEach(function (x) {
      x.classList.toggle('is-active', x.getAttribute('data-cd') === cd);
    });
    veLoc2(); veNhomCot(); veChieu2();
  }

  /* ---- Danh sách vụ việc, vụ án của một cán bộ */
  function veDsVu() {
    var cb = D.canBo.filter(function (x) { return x.hoTen === S.dsVu; })[0] || {};
    var ds = dsVuCua(S.dsVu);
    var cs = chiSo(cb);
    $('#cardLoc2').hidden = true;
    $('#boxNhomCot').hidden = true;
    $('#boxCay').hidden = true;
    $('#boxQuay').hidden = false;
    $('#boxQuay').innerHTML = '<button class="btn" type="button" id="btnQuay">' +
      ic('chev-left', 'ic--14') + 'Quay lại danh sách cán bộ</button>' +
      '<div class="dw-quay__t"><b>' + esc(cb.hoTen || S.dsVu) + '</b> · ' +
      esc(cb.chucDanh || '') + ' · ' + esc(cb.chucVu || '') + ' · ' +
      esc(cb.donViNgan || '') + (cb.doi ? ' · ' + esc(cb.doi) : '') + '</div>';
    $('#btnQuay').addEventListener('click', function () { S.dsVu = ''; veChieu2(); });

    veThe2([
      { n: ds.length, t: 'Hồ sơ đang thụ lý', s: esc('Số liệu ' + nhanKy()) },
      { n: cs.vv, t: 'Vụ việc', s: so(cs.vv_chinh) + ' thụ lý chính · ' + canhBao(cs.vv_qh, 'quá hạn tin báo') },
      { n: cs.va, t: 'Vụ án', s: so(cs.va_chinh) + ' thụ lý chính · ' + canhBao(cs.va_qh, 'quá hạn điều tra') },
      { n: cs.bcdx, t: 'Báo cáo đề xuất', s: 'Tổng số báo cáo đã lập trong kỳ' }
    ]);

    $('#bang2').className = 'tbl tb-vu';
    $('#bang2 thead').innerHTML = '<tr><th class="c st st0">STT</th>' +
      COT_DS_VU.map(function (x) {
        return '<th class="' + (x.kieu === 'main' ? 'col-main' : '') + '">' + esc(x.lb) + '</th>';
      }).join('') + '</tr>';
    $('#bang2 tbody').innerHTML = ds.length ? ds.map(function (r, i) {
      return '<tr data-vu="' + i + '"><td class="c st st0">' + (i + 1) + '</td>' +
        COT_DS_VU.map(function (x) {
          var val = r[x.k];
          if (x.kieu === 'ma') return '<td><span class="ma-hs">' + esc(val) + '</span></td>';
          if (x.kieu === 'main') return '<td class="col-main" title="' + esc(val) +
            '"><div class="clamp">' + esc(val) + '</div></td>';
          if (x.kieu === 'due') return '<td><span class="due ' + esc(r.hanCls || '') + '">' +
            esc(val || '—') + '</span></td>';
          if (x.kieu === 'wrap') return '<td class="wrap"><div class="clamp">' +
            esc(val || '—') + '</div></td>';
          return '<td>' + esc(val == null || val === '' ? '—' : val) + '</td>';
        }).join('') + '</tr>';
    }).join('') : '<tr class="empty"><td colspan="' + (COT_DS_VU.length + 1) +
      '">Cán bộ này chưa được phân công hồ sơ nào trong khoảng ngày đã chọn</td></tr>';
    $('#bang2 tfoot').innerHTML = '';
    $$('#bang2 tbody tr[data-vu]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var r = ds[+tr.getAttribute('data-vu')];
        moNganKeo(r, r.loaiNhom);
      });
    });
    $('#bang2Dem').innerHTML = '<b>' + so(ds.length) + '</b> hồ sơ của ' + esc(S.dsVu) +
      ' · ' + esc(nhanKy());
    $('#bang2Foot').innerHTML = 'Mỗi dòng là một <b>lượt phân công thụ lý</b>; vụ án khởi tố từ ' +
      'tin báo giữ <b>cùng một mã hồ sơ</b> nên xuất hiện ở cả dòng Vụ việc và dòng Vụ án (D-32). ' +
      'Bấm một dòng để xem chi tiết hồ sơ.';
  }

  function ngayVN(s) {
    if (!s || s.indexOf('-') < 0) return s;
    var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0];
  }
  $$('#boxCheDo2 [data-cd]').forEach(function (b) {
    b.addEventListener('click', function () {
      S.cd2 = b.getAttribute('data-cd');
      $$('#boxCheDo2 .tab').forEach(function (x) { x.classList.toggle('is-active', x === b); });
      veLoc2(); veNhomCot(); veChieu2();
    });
  });
  $('#btnXoaLoc2').addEventListener('click', function () {
    if (S.cd2 === 'donvi') S.dk2 = { gomTT: 'x' }; else S.dk2cb = {};
    S.mo2 = {};
    veLoc2(); veChieu2();
  });

  /* ================================================================ 7. CẬP NHẬT CHUNG */
  function capNhat() {
    var ds = ketQua(), v = vt();
    vePhamVi();
    veThe(ds);
    veBang(ds);
    $('#ptCount').textContent = so(tapTrongPhamVi(S.loai).length) + ' ' + LOAI[S.loai].nhan.toLowerCase();
    $('#bangDem').innerHTML = '<b>' + so(ds.length) + '</b> kết quả';
    $('#cardTongHop').hidden = !ds.length;
  }
  function veTatCa() {
    veLoai(); moKhuTheoDieuKien(); veKhuBar(); veLoc(); veCauHoi();
    veLoc2(); veNhomCot(); veChieu2(); capNhat();
  }

  veVaiTro();
  if (location.hash === '#dachieu') { S.oDaChieu = true; S.oChieu2 = false; }
  else if (location.hash === '#donvi') { S.oChieu2 = true; S.oDaChieu = false; }
  veTatCa();
  if (S.oDaChieu && window.__NL && typeof window.__NL.ve === 'function') window.__NL.ve();
  window.__TCTH = { S: S, LOAI: LOAI, ketQua: ketQua, tapTrongPhamVi: tapTrongPhamVi, D: D,
    doiVaiTro: doiVaiTro };
})();
