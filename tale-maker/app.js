/* Tale Maker — logic. Vanilla JS, không framework. */

/* ───────────────────────── ENUMS ───────────────────────── */
const TONG = [['an_lanh','An lành'],['ac','Ác'],['bi','Bi'],['loan','Loạn'],['phu_quy','Phú quý'],['dao','Đạo']];
const LOAI = [['chon_lua','Chọn lựa'],['phan_dinh','Phán định (stat-check)'],['tu_troi','Tự trôi (kể)'],['mat_xich_truyen','Mắt xích truyện']];
const MUC_DET = [['phang','Phẳng'],['phan_ung','Phản ứng'],['det_sau','Dệt sâu']];
const TRANG_THAI = [['nhap','Nháp'],['cho_claude','Chờ Claude'],['da_chuan_hoa','Claude đã chuẩn hóa'],['chot','Chốt']];
const CHI_SO = [['the_luc','Thể lực'],['tri_tue','Trí tuệ'],['duyen','Duyên'],['phuc','Phúc']];
const GIAI_DOAN = [['tuoi_tho','Tuổi thơ (0-12)'],['nien_thieu','Niên thiếu/Trưởng thành (13-50)'],['xe_chieu','Xế chiều (51+)']];
const NGHE = [['di_hoc','Đi học'],['lam_ruong','Làm ruộng'],['lam_quan','Làm quan'],['di_buon','Đi buôn']];
const HON_NHAN = [['doc_than','Độc thân'],['da_cuoi','Đã cưới'],['goa','Góa']];
const CUA_CAI = [['ngheo','Nghèo'],['du','Đủ'],['giau','Giàu']];
const SUC_KHOE = [['lanh','Lành'],['benh','Bệnh'],['tat','Tật']];
const THAN_PHAN = [['nong_dan','Nông dân'],['hoang_tu','Hoàng tử'],['phu_thuong','Phú thương']];
const HUONG_NGHIEP = [['thien','Thiện'],['trung','Trung'],['ac','Ác']];
const VUNG = [['dong_bang','Đồng bằng'],['nui','Núi'],['bien','Biển']];
const THOI_DAI = [['hung_vuong','Hùng Vương'],['phong_kien','Phong kiến'],['can_dai','Cận đại']];

// các trường đổi life-state làm hệ quả (doc 05 §3.5 / §4)
const LIFE_FIELDS = [['cua_cai','Của cải',CUA_CAI],['hon_nhan','Hôn nhân',HON_NHAN],['nghe','Nghề',NGHE],['suc_khoe','Sức khỏe',SUC_KHOE],['vi_tri','Vị trí',null]];

const TITLE_FIELDS = [
  {k:'id',label:'id',idKind:'title'},{k:'ten',label:'Tên'},{k:'mo_ta',label:'Mô tả',long:true},
  {k:'doi_luat',label:'Đổi luật phán định',long:true},
  {k:'tang',label:'Tầng',type:'select',opt:[['thuong','Thường'],['hiem','Hiếm'],['than_thoai','Thần thoại']]}
];
const CHARM_FIELDS = [
  {k:'id',label:'id',idKind:'charm'},{k:'ten',label:'Tên'},{k:'mo_ta',label:'Mô tả',long:true},
  {k:'mo_vuon',label:'Mở vườn thread',long:true},{k:'uu_the',label:'Ưu thế check',type:'select',opt:CHI_SO}
];

const ENTITY_DEFS = {
  souls: {title:'Nhân vật (Soul)', desc:'Mọi "người" tái dùng xuyên kiếp. soul_id bất biến; tên gán mỗi kiếp.', arr:'souls', fields:[
    {k:'soul_id',label:'soul_id',idKind:'soul'},{k:'pool_ten',label:'Tên (pool)',type:'tags'},{k:'nguyen_mau',label:'Nguyên mẫu',long:true},
    {k:'nhan_thread',label:'Thuộc thread',type:'select',opt:'threads'},{k:'vai_co_dinh',label:'Vai cố định',long:true}
  ]},
  locations: {title:'Địa điểm', desc:'Nơi châm ngòi sự kiện/thread.', arr:'locations', fields:[
    {k:'loc_id',label:'loc_id',idKind:'loc'},{k:'vung',label:'Vùng',type:'select',opt:VUNG},{k:'gan_thread',label:'Gắn thread',type:'select',opt:'threads'}
  ]},
  objects: {title:'Vật phẩm', desc:'Đạo cụ / bảo vật / vật xuyên kiếp.', arr:'objects', fields:[
    {k:'obj_id',label:'obj_id',idKind:'obj'},{k:'loai',label:'Loại',type:'select',opt:[['cong_cu','Công cụ'],['bau_vat','Bảo vật'],['vat_thread','Vật thread'],['vat_soi_chi','Vật xuyên kiếp']]},{k:'hieu_ung',label:'Hiệu ứng',long:true}
  ]},
};

/* ───────────────────────── SEED ───────────────────────── */
const SEED = {
  storylets: [
    { id:'chieu_yen_tren_de', loai:'tu_troi', tong:'an_lanh', muc_det:'phang', trong_so:2,
      van:'Năm ấy chẳng có gì đặc biệt. Lúa được mùa, sân nhà phơi đầy thóc vàng óng. Một chiều, cậu mười sáu tuổi ngồi trên bờ đê, nhìn khói bếp nhà ai lên thẳng một dải trong gió lặng. Chẳng hiểu sao, lòng cậu thấy yên ổn lạ.',
      dieu_kien:{ giai_doan:'nien_thieu', huong_nghiep:['trung','thien'] }, trang_thai:'chot',
      lua_chon:[ { kieu:'cung', van:'[Tiếp →]', he_qua:{ flag_set:['ky_uc_khoi_bep'] } } ] },

    { id:'ru_di_choi', loai:'chon_lua', tong:'an_lanh', muc_det:'phang', trong_so:5,
      van:'Tan buổi học, ngoài cổng có người ngấp nghé chờ. Nắng chiều rọi xiên qua giậu mồng tơi.',
      dieu_kien:{ giai_doan:'nien_thieu', nghe:'di_hoc' }, trang_thai:'da_chuan_hoa',
      lua_chon:[
        { kieu:'dong', slot:'ban_di_choi', nguon:'quan_he >= quen', lay:2, uu_tien:'than_nhat', van_mau:'Đi chơi với {ten}', he_qua:{ tri_tue:-1, quan_he:[{target:'{soul}',tinh_cam:1,tuong_tac_manh:false}] } },
        { kieu:'cung', van:'Ở nhà ôn bài', he_qua:{ tri_tue:1 }, van_ket_qua:'' },
        { kieu:'dong', slot:'noi_gan', nguon:'dia_diem_quanh_vung', lay:1, van_mau:'Lủi thủi ra {noi} một mình', he_qua:{ flag_set:['thich_co_doc'] } }
      ] },

    { id:'roi_riu_xuong_suoi', loai:'phan_dinh', tong:'an_lanh', muc_det:'phang', trong_so:4,
      thuoc_thread:'riu_vang_riu_bac', character:'S_thuy_than', vat:['riu_sat','riu_vang'],
      van:'Lưỡi rìu tuột khỏi tay, rơi tõm xuống dòng suối sâu. Mặt nước khép lại, chỉ còn vài bong bóng nổi lên. Cây rìu ấy là cả gia tài để chàng lên rừng kiếm củi nuôi mẹ già. Chàng đang ngồi thẫn thờ bên bờ thì mặt suối bỗng rẽ ra. Một ông lão râu tóc bạc phơ hiện lên, tay nâng một lưỡi rìu vàng chói lòa: "Có phải rìu của con đây không?"',
      dieu_kien:{ nghe:'lam_ruong', vi_tri:'suoi', flag_cam:['da_choi_riu_vang'] }, trang_thai:'chot',
      lua_chon:[
        { kieu:'cung', van:'"Thưa, không phải. Rìu của con bằng sắt."', he_qua:{ karma:5, reward_trait:'luoi_riu_that', flag_set:['da_choi_riu_vang'] }, van_ket_qua:'Ông lão mỉm cười, trao lại đúng lưỡi rìu sắt cũ — và tặng thêm cả rìu vàng vì lòng thành thật của con.' },
        { kieu:'cung', van:'"Dạ phải, chính là nó!"', he_qua:{ karma:-10, flag_set:['da_choi_riu_vang'], extra:{ branch:'ket_cuc_ran_de' } }, van_ket_qua:'Mặt nước tối sầm. Ông lão chìm xuống, mang theo cả lưỡi rìu sắt. Chàng về tay không, lòng nặng trĩu.' },
        { kieu:'cung', van:'Lắc đầu bỏ về, không màng.', he_qua:{ flag_set:['da_choi_riu_vang'], life_state:{ cua_cai:'ngheo' } }, van_ket_qua:'Chàng lủi thủi về, đành mượn rìu hàng xóm mà sống qua ngày.' }
      ] },

    { id:'gap_thu_du_tuoi_20', loai:'phan_dinh', tong:'an_lanh', muc_det:'phang', trong_so:4,
      van:'Một con hổ chắn lối. Tim con đập dồn, hơi thở nóng hổi của nó phả tới chỗ chàng nấp.',
      dieu_kien:{ tuoi:[18,25], flag_can:['vao_rung'] }, trang_thai:'da_chuan_hoa',
      lua_chon:[
        { kieu:'cung', co_check:true, van:'Chạy trốn', phan_dinh:{ chi_so:'the_luc', do_kho:12 },
          he_qua_thanh:{ flag_set:['thoat_than'] }, van_ket_qua_thanh:'Chàng băng qua bụi rậm, tim đập thình thịch, nhưng thoát được.',
          he_qua_bai:{ the_luc:-3, flag_set:['bi_thuong'] }, van_ket_qua_bai:'Vuốt hổ cào trúng vai. Máu loang, chàng lết về trong cơn sốt.' },
        { kieu:'cung', co_check:true, van:'Tìm chỗ nấp, dùng mưu', phan_dinh:{ chi_so:'tri_tue', do_kho:10 },
          he_qua_thanh:{ flag_set:['qua_duoc'], extra:{ item:'vat_nhat_duoc' } }, van_ket_qua_thanh:'Nín thở sau tảng đá, chàng chờ con hổ bỏ đi, rồi nhặt được một vật rơi bên đường.',
          he_qua_bai:{ flag_set:['bi_phat_hien'] }, van_ket_qua_bai:'Cành khô gãy rắc. Con hổ quay phắt lại.' }
      ] },

    { id:'nguoi_la_xin_nuoc', loai:'chon_lua', tong:'bi', muc_det:'det_sau', trong_so:3,
      character:'{oan_gia}',
      van:'Một người lạ dừng chân trước cổng, xin nàng miếng nước. Gương mặt ấy nàng chưa từng gặp trong đời này — vậy mà sống lưng chợt lạnh, như đã từng nợ người này một điều gì rất nặng, ở một nơi rất xa.',
      van_nho_kiep:'Một người lạ dừng chân trước cổng, xin nàng miếng nước. Và lần này, nàng NHỚ. Chính là kẻ nàng đã hại, ba kiếp trước.',
      dieu_kien:{ co_oan_gia:true, huong_nghiep:['trung','thien'] }, trang_thai:'chot',
      lua_chon:[
        { kieu:'cung', van:'Mời vào, đãi một bữa cơm tử tế.', he_qua:{ karma:15, quan_he:[{target:'{oan_gia}',tinh_cam:3,tuong_tac_manh:true}], extra:{ cat_vong_oan_gia:true } }, van_ket_qua:'Người ấy ăn xong, ngẩng lên nhìn nàng rất lâu, ánh mắt dịu lại. Rồi lặng lẽ đi. Một gánh nặng vô hình nào đó, nàng thấy nhẹ bẫng.' },
        { kieu:'cung', van:'Lạnh lùng, xua tay đuổi đi.', he_qua:{ karma:-5, quan_he:[{target:'{oan_gia}',tinh_cam:-2,tuong_tac_manh:true}], extra:{ leo_thang_oan_gia:true } }, van_ket_qua:'Người ấy lặng lẽ quay lưng. Nhưng ánh mắt trước khi đi khiến nàng rùng mình suốt đêm.' },
        { kieu:'cung', van:'Lặng lẽ múc cho bát nước, rồi tiễn.', he_qua:{ karma:0 }, van_ket_qua:'Người ấy uống cạn, gật đầu cảm tạ, rồi khuất sau khúc quanh. Nàng đứng nhìn theo, lòng dợn lên một nỗi không tên.' }
      ] }
  ],
  threads: [
    { id:'riu_vang_riu_bac', garden:'nong_dan', ignition:{ identity:'nong_dan', activity:'don_cui', vi_tri:'suoi' },
      steps:['roi_riu_xuong_suoi'],
      moral_fork:[
        { ten:'trung_thuc', choice:'Thưa, không phải', reward_trait:'luoi_riu_that', karma:5, branch:'' },
        { ten:'tham_lam', choice:'Dạ phải', reward_trait:'', karma:-10, branch:'ket_cuc_ran_de' }
      ], payoff:{ so_truyen_entry:'Rìu Vàng Rìu Bạc' } },
    { id:'an_khe_tra_vang', garden:'nong_dan', ignition:{ identity:'nong_dan', activity:'trong_khe', vi_tri:'' },
      steps:[],
      moral_fork:[
        { ten:'tri_tuc', choice:'may túi ba gang', reward_trait:'tri_tuc', karma:5, branch:'' },
        { ten:'tham_lam', choice:'may túi thật to', reward_trait:'', karma:-10, branch:'ket_cuc_ran_de' }
      ], payoff:{ so_truyen_entry:'Ăn Khế Trả Vàng' } }
  ],
  souls: [
    { soul_id:'S_thuy_than', pool_ten:['ông lão','thủy thần'], nguyen_mau:'thần linh chính trực', nhan_thread:'riu_vang_riu_bac', vai_co_dinh:'' },
    { soul_id:'S_ban_than', pool_ten:['Tí','Mai','Lan'], nguyen_mau:'nghĩa khí', nhan_thread:'', vai_co_dinh:'' },
    { soul_id:'S_me', pool_ten:['mẹ'], nguyen_mau:'tần tảo', nhan_thread:'', vai_co_dinh:'' },
    { soul_id:'S_diem_vuong', pool_ten:['Diêm Vương'], nguyen_mau:'nghiêm minh', nhan_thread:'', vai_co_dinh:'Diêm Vương' }
  ],
  locations: [
    { loc_id:'lang', vung:'dong_bang', gan_thread:'' },
    { loc_id:'mien_nui', vung:'nui', gan_thread:'' },
    { loc_id:'suoi', vung:'nui', gan_thread:'riu_vang_riu_bac' },
    { loc_id:'kinh_thanh', vung:'dong_bang', gan_thread:'' },
    { loc_id:'cho', vung:'dong_bang', gan_thread:'' }
  ],
  objects: [
    { obj_id:'riu_sat', loai:'cong_cu', hieu_ung:'' },
    { obj_id:'riu_vang', loai:'bau_vat', hieu_ung:'' },
    { obj_id:'cay_khe', loai:'vat_thread', hieu_ung:'' },
    { obj_id:'tui_ba_gang', loai:'vat_thread', hieu_ung:'' }
  ],
  loadout: {
    titles: [
      { id:'cuu_nhan_do_the', ten:'Cứu nhân độ thế', mo_ta:'Mở/ưu thế cho các đường cứu người trong sự kiện hiểm.', doi_luat:'mở đường giải', tang:'hiem' },
      { id:'cao_tang_dac_dao', ten:'Cao tăng đắc đạo', mo_ta:'Mở đường thuyết phục/cảm hóa, phán định theo Duyên.', doi_luat:'đổi chỉ số check', tang:'hiem' },
      { id:'khue_moc_lang', ten:'Khuê Mộc Lang', mo_ta:'Tăng tần suất sự kiện tốt, ưu thế thi cử/học vấn.', doi_luat:'nới biên', tang:'than_thoai' }
    ],
    charms: [
      { id:'than_van', ten:'Thần Văn', mo_ta:'Mở thread nho sinh/thi cử.', mo_vuon:'thi_cu', uu_the:'tri_tue' },
      { id:'than_vo', ten:'Thần Võ', mo_ta:'Mở thread võ/loạn lạc.', mo_vuon:'vo_loan', uu_the:'the_luc' },
      { id:'than_tai', ten:'Thần Tài', mo_ta:'Mở thread thương hồ.', mo_vuon:'thuong_ho', uu_the:'duyen' }
    ]
  }
};

/* ───────────────────────── STATE ───────────────────────── */
const COLLECTIONS = ['storylets','threads','souls','locations','objects','loadout'];
const LS_KEY = 'tale_maker_data_v1';
let SERVER = false;
let BLOCK_SAVE = false;   // bật khi server báo file hỏng và không có bản lưu trình duyệt → cấm ghi đè
let IS_SEED = false;      // nội dung hiện tại là dữ liệu mẫu (chưa ai sửa)
const state = {
  data: { storylets:[], threads:[], souls:[], locations:[], objects:[], loadout:{titles:[],charms:[]} },
  selSl: null, selTh: null, tab: 'storylets',
  filters: { search:'', than_phan:'', tong:'', muc_det:'', trang_thai:'' }
};

/* ───────────────────────── HELPERS ───────────────────────── */
const $ = (s, r=document) => r.querySelector(s);

function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const sk in v) { if (sk.startsWith('--')) e.style.setProperty(sk, v[sk]); else e.style[sk] = v[sk]; }
    } else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v != null && v !== false) e.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    e.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return e;
}
function label(opts, v) { const f = opts.find(o => o[0] === v); return f ? f[1] : (v || '—'); }
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
// chỉ ép số/boolean khi nguyên vẹn — giữ chuỗi có số dẫn đầu (vd "007", "2024_01")
function coerce(v) { if (v === 'true') return true; if (v === 'false') return false; if (v !== '' && !isNaN(Number(v)) && String(Number(v)) === v.trim()) return Number(v); return v; }
function uniqueId(base, taken) { base = (base||'').trim() || 'id'; if (!taken.includes(base)) return base; let n = 2; while (taken.includes(base + '_' + n)) n++; return base + '_' + n; }

function field(lbl, control) { return el('div', {class:'field'}, lbl ? el('label', null, lbl) : null, control); }
function textInput(value, onInput, opts={}) {
  const i = el('input', {type: opts.type||'text', value: value==null?'':value, placeholder: opts.ph||''});
  if (opts.mono) i.style.fontFamily = 'ui-monospace,monospace';
  i.addEventListener('input', () => onInput(opts.type==='number' ? (i.value===''?null:Number(i.value)) : i.value));
  return i;
}
function autosize(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
function autosizeAll(root) { root.querySelectorAll('textarea.auto').forEach(autosize); }
function textArea(value, onInput, cls='') {
  const t = el('textarea', {class: ('auto ' + cls).trim()}); t.value = value==null?'':value;
  t.addEventListener('input', () => { onInput(t.value); autosize(t); });
  return t;
}
function sectionHelp(html) { return el('div', {class:'section-help', html: html}); }
// khối gập (details). open=true để mở sẵn.
function detailsBlock(summaryNode, open, cls, ...children) {
  const d = el('details', {class: 'fold ' + (cls||'')}); if (open) d.setAttribute('open','');
  d.append(el('summary', null, summaryNode));
  d.append(el('div', {class:'fold-body'}, ...children));
  return d;
}
function selectEl(opts, value, onChange) {
  const s = el('select');
  for (const [v, l] of opts) { const o = el('option', {value: v}, l); if (v === (value==null?'':value)) o.selected = true; s.append(o); }
  s.addEventListener('change', () => onChange(s.value));
  return s;
}
function checkbox(lbl, checked, onChange) {
  const c = el('input', {type:'checkbox'}); c.checked = !!checked;
  c.addEventListener('change', () => onChange(c.checked));
  return el('label', {class:'checkbox'}, c, lbl);
}
function multiCheck(arr, options) {
  const w = el('div', {class:'inline'});
  for (const [v, l] of options) {
    const c = el('input', {type:'checkbox'}); c.checked = arr.includes(v);
    c.addEventListener('change', () => { const i = arr.indexOf(v); if (c.checked && i<0) arr.push(v); if (!c.checked && i>=0) arr.splice(i,1); touch(); });
    w.append(el('label', {class:'checkbox'}, c, l));
  }
  return w;
}
function tagsInput(arr, onChange) {
  const wrap = el('div', {class:'tags'});
  function draw() {
    wrap.innerHTML = '';
    arr.forEach((v, i) => wrap.append(el('span', {class:'chip'}, v, el('span', {class:'x', onclick:()=>{arr.splice(i,1);onChange&&onChange();draw();}}, '×'))));
    const inp = el('input', {type:'text', placeholder:'+ thêm…'});
    inp.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ',') { ev.preventDefault(); const t = inp.value.trim().replace(/,+$/,''); if (t) { arr.push(t); onChange&&onChange(); draw(); wrap.lastChild.focus(); } }
      else if (ev.key === 'Backspace' && !inp.value && arr.length) { arr.pop(); onChange&&onChange(); draw(); wrap.lastChild.focus(); }
    });
    wrap.append(inp);
  }
  draw();
  return wrap;
}
function tuoiRange(dk) {
  const a = el('input', {type:'number', placeholder:'từ', style:{width:'70px'}});
  const b = el('input', {type:'number', placeholder:'đến', style:{width:'70px'}});
  if (Array.isArray(dk.tuoi)) { a.value = dk.tuoi[0]==null?'':dk.tuoi[0]; b.value = dk.tuoi[1]==null?'':dk.tuoi[1]; }
  const upd = () => { if (a.value==='' && b.value==='') dk.tuoi = null; else dk.tuoi = [a.value===''?null:Number(a.value), b.value===''?null:Number(b.value)]; touch(); };
  a.addEventListener('input', upd); b.addEventListener('input', upd);
  return el('div', {class:'inline'}, a, el('span', {class:'muted-note'}, '–'), b);
}

/* option builders from data */
function threadOpt() { return state.data.threads.map(t => [t.id, t.id]); }
function locOpt() { return state.data.locations.map(l => [l.loc_id, l.loc_id]); }
function soulOpt() { return state.data.souls.map(s => [s.soul_id, (s.pool_ten&&s.pool_ten[0]) ? `${s.soul_id} (${s.pool_ten[0]})` : s.soul_id]); }
function objOpt() { return state.data.objects.map(o => [o.obj_id, o.obj_id]); }
function slOpt() { return state.data.storylets.map(s => [s.id, s.id]); }
function titleOpt() { return state.data.loadout.titles.map(t => [t.id, t.ten||t.id]); }
function charmOpt() { return state.data.loadout.charms.map(c => [c.id, c.ten||c.id]); }

/* ───────────────────────── DEFAULTS / NORMALIZE ───────────────────────── */
function blankHeQua() { return { karma:0, the_luc:0, tri_tue:0, duyen:0, phuc:0, flag_set:[], reward_trait:'', quan_he:[], life_state:{cua_cai:'',hon_nhan:'',nghe:'',suc_khoe:'',vi_tri:''}, extra:{} }; }
function blankChoice() { return { kieu:'cung', co_check:false, van:'', phan_dinh:{chi_so:'the_luc',do_kho:10}, he_qua:blankHeQua(), van_ket_qua:'', he_qua_thanh:blankHeQua(), he_qua_bai:blankHeQua(), van_ket_qua_thanh:'', van_ket_qua_bai:'', gieo_mam:'', dan_toi:'', slot:'', nguon:'', lay:1, uu_tien:'', van_mau:'' }; }
function blankStorylet(id) {
  return { id: id || ('la_moi_' + Math.floor(performance.now())), loai:'chon_lua', tong:'an_lanh', muc_det:'phang',
    thuoc_thread:'', character:'', vat:[], trong_so:3, van:'', van_nho_kiep:'', mot_lan:false,
    dieu_kien:{ than_phan:'', tuoi:null, giai_doan:'', vi_tri:'', nghe:'', hon_nhan:'', cua_cai:'', suc_khoe:'', huong_nghiep:[], flag_can:[], flag_cam:[], requires_title:'', requires_charm:'', thoi_dai:'', co_oan_gia:false },
    lua_chon:[], trang_thai:'nhap' };
}
function blankThread() { return { id:'thread_moi', garden:'', ignition:{identity:'',activity:'',vi_tri:''}, steps:[], moral_fork:[], payoff:{so_truyen_entry:''} }; }

function fillDefaults(obj, tmpl) {
  for (const k in tmpl) {
    if (obj[k] === undefined) obj[k] = JSON.parse(JSON.stringify(tmpl[k]));
    // chỉ đệ quy khi CẢ HAI cùng là object-không-mảng (tránh nhồi thuộc tính vào mảng/primitive)
    else if (tmpl[k] && typeof tmpl[k] === 'object' && !Array.isArray(tmpl[k]) &&
             obj[k] && typeof obj[k] === 'object' && !Array.isArray(obj[k])) fillDefaults(obj[k], tmpl[k]);
  }
  return obj;
}
function normalizeHeQua(h) { return h ? fillDefaults(h, blankHeQua()) : blankHeQua(); }
function normalize(d) {
  d = d || {};
  const out = {
    storylets: (Array.isArray(d.storylets)?d.storylets:[]).map(s => fillDefaults(s, blankStorylet())),
    threads: (Array.isArray(d.threads)?d.threads:[]).map(t => fillDefaults(t, blankThread())),
    souls: Array.isArray(d.souls)?d.souls:[], locations: Array.isArray(d.locations)?d.locations:[], objects: Array.isArray(d.objects)?d.objects:[],
    loadout: { titles: (d.loadout&&Array.isArray(d.loadout.titles))?d.loadout.titles:[], charms: (d.loadout&&Array.isArray(d.loadout.charms))?d.loadout.charms:[] }
  };
  out.storylets.forEach(s => {
    s.lua_chon = (Array.isArray(s.lua_chon)?s.lua_chon:[]).map(c => {
      c = fillDefaults(c, blankChoice());
      c.he_qua = normalizeHeQua(c.he_qua); c.he_qua_thanh = normalizeHeQua(c.he_qua_thanh); c.he_qua_bai = normalizeHeQua(c.he_qua_bai);
      return c;
    });
  });
  return out;
}
function deepSeed() { return normalize(JSON.parse(JSON.stringify(SEED))); }
function isEmpty(d) { return !(d.storylets&&d.storylets.length) && !(d.souls&&d.souls.length) && !(d.threads&&d.threads.length)
  && !(d.locations&&d.locations.length) && !(d.objects&&d.objects.length)
  && !(d.loadout && ((d.loadout.titles&&d.loadout.titles.length) || (d.loadout.charms&&d.loadout.charms.length))); }
// file người dùng nhập có "đúng dáng" Tale Maker không?
function looksLikeContent(d) {
  return d && typeof d === 'object' && !Array.isArray(d) &&
    (Array.isArray(d.storylets) || Array.isArray(d.threads) || Array.isArray(d.souls) ||
     Array.isArray(d.locations) || Array.isArray(d.objects) || (d.loadout && typeof d.loadout === 'object'));
}

/* ───────────────────────── PERSISTENCE ───────────────────────── */
const API = '/api/content';
const _pending = new Set();
function persistLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(state.data)); } catch (e) {} }
let statusTimer;
function setStatus(msg, cls) {
  const e = $('#saveStatus'); if (!e) return; e.textContent = msg; e.className = 'save-status' + (cls?' '+cls:'');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    e.textContent = BLOCK_SAVE ? '⚠ file hỏng — chưa lưu' : (SERVER ? 'Tự lưu vào file ✓' : 'Tự lưu (trình duyệt) ✓');
    e.className = 'save-status' + (BLOCK_SAVE?' err':'');
  }, 1500);
}
async function saveCollection(name) {
  if (BLOCK_SAVE) { setStatus('⚠ Không lưu (file gốc đang hỏng)', 'err'); return; }
  IS_SEED = false;
  persistLocal();
  if (SERVER) {
    try {
      const r = await fetch(`${API}/${name}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(state.data[name]) });
      if (!r.ok) throw new Error('http');
      _pending.delete(name);
      setStatus('Đã lưu vào file ✓', 'ok');
    } catch (e) { setStatus('Lỗi lưu file (vẫn giữ ở trình duyệt)', 'err'); }
  } else setStatus('Đã lưu (trình duyệt) ✓', 'ok');
}
const _debs = {};
function saveCollectionDebounced(name) { if (BLOCK_SAVE) return; _pending.add(name); IS_SEED = false; persistLocal(); if (!_debs[name]) _debs[name] = debounce(() => saveCollection(name), 500); _debs[name](); }
async function saveAll() { for (const n of COLLECTIONS) await saveCollection(n); }
// flush đồng bộ trước khi rời trang — không để mất thao tác cuối khi đóng tab
function flushPending() {
  persistLocal();
  if (!SERVER || BLOCK_SAVE) return;
  _pending.forEach(name => {
    try { const x = new XMLHttpRequest(); x.open('PUT', `${API}/${name}`, false); x.setRequestHeader('Content-Type','application/json'); x.send(JSON.stringify(state.data[name])); } catch (e) {}
  });
  _pending.clear();
}

const refreshSlDeb = debounce(() => renderSlList(), 250);
const refreshThDeb = debounce(() => renderThList(), 250);
function touch(name='storylets') { saveCollectionDebounced(name); if (name==='storylets') refreshSlDeb(); if (name==='threads') refreshThDeb(); }

async function loadAll() {
  try {
    const r = await fetch(API, { cache:'no-store' });
    if (r.ok) {
      SERVER = true;
      const d = await r.json();
      if (isEmpty(d)) {
        // server rỗng = chạy lần đầu: ưu tiên khôi phục bản trình duyệt nếu có, không thì seed mẫu
        const ls = localStorage.getItem(LS_KEY);
        if (ls) { try { const p = JSON.parse(ls); if (!isEmpty(normalize(p))) { state.data = normalize(p); await saveAll(); return; } } catch (e) {} }
        state.data = deepSeed(); IS_SEED = true; await saveAll(); IS_SEED = true; return;
      }
      state.data = normalize(d); return;
    }
    if (r.status === 500) {
      // server SỐNG nhưng file JSON hỏng → TUYỆT ĐỐI không seed đè. Giữ bản trình duyệt nếu có, không thì khoá ghi.
      SERVER = true;
      const ls = localStorage.getItem(LS_KEY);
      if (ls) { try { state.data = normalize(JSON.parse(ls)); return; } catch (e) {} }
      state.data = normalize(null); BLOCK_SAVE = true; return;
    }
  } catch (e) { /* không có server → fallback */ }
  SERVER = false;
  const ls = localStorage.getItem(LS_KEY);
  if (ls) { try { state.data = normalize(JSON.parse(ls)); return; } catch (e) {} }
  state.data = deepSeed(); IS_SEED = true; persistLocal();
}

/* ───────────────────────── CASCADE đổi id ───────────────────────── */
function allHeQuaInStorylets() {
  const out = [];
  state.data.storylets.forEach(s => (s.lua_chon||[]).forEach(c => { [c.he_qua, c.he_qua_thanh, c.he_qua_bai].forEach(h => { if (h) out.push(h); }); }));
  return out;
}
// đổi id một entity → cập nhật mọi nơi đang trỏ tới nó (giữ lời hứa doc 05 §5 "sửa một chỗ")
function cascadeRename(kind, oldId, newId) {
  if (!oldId || oldId === newId) return;
  const S = state.data;
  if (kind === 'storylet') {
    S.threads.forEach(t => { t.steps = (t.steps||[]).map(x => x===oldId?newId:x); });
    S.storylets.forEach(s => (s.lua_chon||[]).forEach(c => { if (c.dan_toi===oldId) c.dan_toi=newId; }));
    saveCollectionDebounced('storylets'); saveCollectionDebounced('threads');
  } else if (kind === 'thread') {
    S.storylets.forEach(s => { if (s.thuoc_thread===oldId) s.thuoc_thread=newId; });
    S.souls.forEach(x => { if (x.nhan_thread===oldId) x.nhan_thread=newId; });
    S.locations.forEach(x => { if (x.gan_thread===oldId) x.gan_thread=newId; });
    ['storylets','souls','locations'].forEach(saveCollectionDebounced);
  } else if (kind === 'soul') {
    S.storylets.forEach(s => { if (s.character===oldId) s.character=newId; });
    allHeQuaInStorylets().forEach(h => (h.quan_he||[]).forEach(r => { if (r.target===oldId) r.target=newId; }));
    saveCollectionDebounced('storylets');
  } else if (kind === 'loc') {
    S.storylets.forEach(s => { if (s.dieu_kien && s.dieu_kien.vi_tri===oldId) s.dieu_kien.vi_tri=newId; });
    S.threads.forEach(t => { if (t.ignition && t.ignition.vi_tri===oldId) t.ignition.vi_tri=newId; });
    saveCollectionDebounced('storylets'); saveCollectionDebounced('threads');
  } else if (kind === 'obj') {
    S.storylets.forEach(s => { s.vat = (s.vat||[]).map(x => x===oldId?newId:x); });
    saveCollectionDebounced('storylets');
  } else if (kind === 'title') {
    S.storylets.forEach(s => { if (s.dieu_kien && s.dieu_kien.requires_title===oldId) s.dieu_kien.requires_title=newId; });
    saveCollectionDebounced('storylets');
  } else if (kind === 'charm') {
    S.storylets.forEach(s => { if (s.dieu_kien && s.dieu_kien.requires_charm===oldId) s.dieu_kien.requires_charm=newId; });
    saveCollectionDebounced('storylets');
  }
}

/* ───────────────────────── STORYLET LIST ───────────────────────── */
function filteredStorylets() {
  const f = state.filters;
  return state.data.storylets.filter(s => {
    if (f.search) { const q = f.search.toLowerCase(); if (!(s.id.toLowerCase().includes(q) || (s.van||'').toLowerCase().includes(q))) return false; }
    if (f.than_phan && s.dieu_kien.than_phan !== f.than_phan) return false;
    if (f.tong && s.tong !== f.tong) return false;
    if (f.muc_det && s.muc_det !== f.muc_det) return false;
    if (f.trang_thai && s.trang_thai !== f.trang_thai) return false;
    return true;
  });
}
function renderSlList() {
  const cont = $('#slList'); cont.innerHTML = '';
  const items = filteredStorylets();
  if (!items.length) { cont.append(el('div', {class:'empty'}, 'Không có lá nào khớp.')); return; }
  for (const s of items) {
    cont.append(el('div', {class:'list-item' + (s.id===state.selSl?' active':''), style:{'--tone':`var(--t-${s.tong})`}, onclick:()=>{ state.selSl=s.id; renderSlList(); renderEditor(); }},
      el('div', {class:'li-title'}, s.id),
      el('div', {class:'li-meta'},
        el('span', {class:'tone-dot', style:{background:`var(--t-${s.tong})`}}),
        label(TONG, s.tong),
        el('span', {class:'badge s-'+s.trang_thai}, label(TRANG_THAI, s.trang_thai))
      ),
      s.van ? el('div', {class:'li-van'}, s.van) : null
    ));
  }
}

/* ───────────────────────── HE QUA EDITOR ───────────────────────── */
function miniNum(lbl, obj, k) { return field(lbl, textInput(obj[k], v => { obj[k] = v==null?0:v; touch(); }, {type:'number'})); }
// Ảnh hưởng quan hệ (2 biến, doc 05 §7) — thêm theo nhu cầu, lá phẳng để trống
function renderQuanHe(heq) {
  if (!Array.isArray(heq.quan_he)) heq.quan_he = [];
  const rows = el('div');
  function draw() {
    rows.innerHTML = '';
    heq.quan_he.forEach((r, i) => {
      rows.append(el('div', {class:'rel-row'},
        field('Đối tượng', selectEl([['{soul}','{soul} — nhân vật của lá'],['{oan_gia}','{oan_gia} — oan gia (engine rút)'],...soulOpt()], r.target, v=>{r.target=v;touch();})),
        field('Tình cảm ±', textInput(r.tinh_cam, v=>{r.tinh_cam=v==null?0:v;touch();}, {type:'number'})),
        el('div', {class:'field'}, el('label', null, ' '), checkbox('Tương tác mạnh (+1 Duyên nghiệp)', r.tuong_tac_manh, v=>{r.tuong_tac_manh=v;touch();})),
        el('button', {class:'btn small ghost', title:'Xóa', onclick:()=>{ heq.quan_he.splice(i,1); touch(); draw(); }}, '×')
      ));
    });
  }
  draw();
  const add = el('button', {class:'btn small', onclick:()=>{ heq.quan_he.push({target:'{soul}',tinh_cam:0,tuong_tac_manh:false}); touch(); draw(); }}, '+ ảnh hưởng quan hệ');
  return el('div', {class:'subblock'},
    el('div', {class:'sb-title'}, 'Ảnh hưởng quan hệ (liên-kiếp)'),
    sectionHelp('Chỉnh <b>Tình cảm</b> (0–10, engine tự kéo về 5 mỗi kiếp) với một soul. Tick <b>Tương tác mạnh</b> khi là yêu sâu / cứu mạng / phản bội / giết → engine +1 <b>Duyên nghiệp</b> (không phai, quyết ai theo sang kiếp sau). <code>{soul}</code> = nhân vật của lá; <code>{oan_gia}</code> = oan gia engine rút.'),
    rows, add);
}
function renderLifeState(heq) {
  if (!heq.life_state || typeof heq.life_state !== 'object' || Array.isArray(heq.life_state)) heq.life_state = {cua_cai:'',hon_nhan:'',nghe:'',suc_khoe:'',vi_tri:''};
  const ls = heq.life_state;
  const anySet = Object.values(ls).some(v => v);
  const row = el('div', {class:'ls-row'},
    ...LIFE_FIELDS.map(([k,lbl,opts]) => field(lbl, selectEl([['','—'],...(opts||locOpt())], ls[k], v=>{ls[k]=v;touch();})))
  );
  const summary = el('span', null, 'Đổi life-state làm hệ quả ', el('span', {class:'glance'}, anySet ? '(đang đổi: ' + LIFE_FIELDS.filter(([k])=>ls[k]).map(([,lbl])=>lbl.toLowerCase()).join(', ') + ')' : '(cưới · của cải · nghề · sức khỏe · vị trí)'));
  return detailsBlock(summary, anySet, 'sub', sectionHelp('Hệ quả thay đổi <b>hoàn cảnh sống</b>. Để <b>—</b> nếu không đổi.'), row);
}
function renderHeQua(heq) {
  return el('div', null,
    el('div', {class:'heq-grid'}, miniNum('Karma',heq,'karma'), miniNum('Thể lực',heq,'the_luc'), miniNum('Trí tuệ',heq,'tri_tue'), miniNum('Duyên (chỉ số)',heq,'duyen'), miniNum('Phúc',heq,'phuc')),
    el('div', {class:'row'}, field('Đặt cờ (flag_set)', tagsInput(heq.flag_set, ()=>touch())), field('Tặng trait', textInput(heq.reward_trait, v=>{heq.reward_trait=v;touch();}))),
    renderQuanHe(heq),
    renderLifeState(heq),
    renderExtra(heq.extra)
  );
}
function renderExtra(extra) {
  const wrap = el('div');
  wrap.append(el('div', {class:'muted-note', style:{margin:'6px 0 4px'}}, 'Hệ quả khác (vd: cat_vong_oan_gia=true, branch=…, item=…)'));
  const rows = el('div'); wrap.append(rows);
  function draw() {
    rows.innerHTML = '';
    Object.keys(extra).forEach(k => {
      const kIn = el('input', {type:'text', value:k, placeholder:'khóa'});
      const vIn = el('input', {type:'text', value:String(extra[k]), placeholder:'giá trị'});
      const del = el('button', {class:'btn small ghost', onclick:()=>{ delete extra[k]; touch(); draw(); }}, '×');
      kIn.addEventListener('change', () => { const nk = kIn.value.trim(); const v = coerce(vIn.value); delete extra[k]; if (nk) extra[nk] = v; touch(); draw(); });
      vIn.addEventListener('change', () => { extra[k] = coerce(vIn.value); touch(); });
      rows.append(el('div', {class:'extra-row'}, kIn, vIn, del));
    });
  }
  draw();
  wrap.append(el('button', {class:'btn small', onclick:()=>{ let n=1; while (('khoa'+n) in extra) n++; extra['khoa'+n]=''; touch(); draw(); }}, '+ thêm hệ quả'));
  return wrap;
}

/* ───────────────────────── CHOICE EDITOR ───────────────────────── */
function subTitled(t, ...nodes) { return el('div', {class:'subblock'}, el('div', {class:'sb-title'}, t), ...nodes); }
function choiceHasContent(c) { return (c.van||'').trim() || (c.van_mau||'').trim() || (c.van_ket_qua||'').trim() || (c.slot||'').trim(); }
function renderChoice(s, c, idx) {
  const block = el('div', {class:'choice'});
  block.append(el('div', {class:'choice-head'},
    el('div', {class:'ord'}, idx+1),
    selectEl([['cung','Lựa chọn cứng'],['dong','Slot động']], c.kieu, v => { c.kieu=v; touch(); renderEditor(); }),
    el('div', {class:'spacer'}),
    el('button', {class:'btn small ghost', title:'Lên', onclick:()=>{ if(idx>0){ [s.lua_chon[idx-1],s.lua_chon[idx]]=[s.lua_chon[idx],s.lua_chon[idx-1]]; touch(); renderEditor(); } }}, '↑'),
    el('button', {class:'btn small ghost', title:'Xuống', onclick:()=>{ if(idx<s.lua_chon.length-1){ [s.lua_chon[idx+1],s.lua_chon[idx]]=[s.lua_chon[idx],s.lua_chon[idx+1]]; touch(); renderEditor(); } }}, '↓'),
    el('button', {class:'btn small ghost', title:'Xóa', onclick:()=>{ if (choiceHasContent(c) && !confirm('Xóa lựa chọn này?')) return; s.lua_chon.splice(idx,1); touch(); renderEditor(); }}, '×')
  ));

  if (c.kieu === 'dong') {
    block.append(
      el('div', {class:'row'},
        field('Tên slot', textInput(c.slot, v=>{c.slot=v;touch();})),
        field('Lấy tối đa', textInput(c.lay, v=>{c.lay = v==null?1:v;touch();}, {type:'number'})),
        field('Ưu tiên', textInput(c.uu_tien, v=>{c.uu_tien=v;touch();}, {ph:'than_nhat'}))
      ),
      field('Nguồn (luật lọc sổ quan hệ)', textInput(c.nguon, v=>{c.nguon=v;touch();}, {ph:'vd: quan_he >= quen'})),
      field('Văn mẫu — engine sẽ thay {ten}/{noi} lúc chạy, phải đọc trơn với mọi tên', textArea(c.van_mau, v=>{c.van_mau=v;touch();})),
      subTitled('Hệ quả', renderHeQua(c.he_qua))
    );
    return block;
  }

  block.append(field('Văn lựa chọn', textArea(c.van, v=>{c.van=v;touch();})));
  block.append(checkbox('Có phán định (stat-check)', c.co_check, v=>{ c.co_check=v; touch(); renderEditor(); }));
  if (c.co_check) {
    block.append(el('div', {class:'row'},
      field('Chỉ số check', selectEl(CHI_SO, c.phan_dinh.chi_so, v=>{c.phan_dinh.chi_so=v;touch();})),
      field('Độ khó', textInput(c.phan_dinh.do_kho, v=>{c.phan_dinh.do_kho = v==null?0:v;touch();}, {type:'number'}))
    ));
    block.append(el('div', {class:'subblock sb-thanh'}, el('div',{class:'sb-title'},'✔ Thành công'), renderHeQua(c.he_qua_thanh), field('Văn kết quả (thành)', textArea(c.van_ket_qua_thanh, v=>{c.van_ket_qua_thanh=v;touch();}))));
    block.append(el('div', {class:'subblock sb-bai'}, el('div',{class:'sb-title'},'✘ Thất bại'), renderHeQua(c.he_qua_bai), field('Văn kết quả (bại)', textArea(c.van_ket_qua_bai, v=>{c.van_ket_qua_bai=v;touch();}))));
  } else {
    block.append(subTitled('Hệ quả', renderHeQua(c.he_qua)));
    block.append(field('Văn kết quả (cảnh xảy ra sau khi chọn)', textArea(c.van_ket_qua, v=>{c.van_ket_qua=v;touch();})));
  }
  block.append(el('div', {class:'row'},
    field('Gieo mầm (flag vọng sang sau)', textInput(c.gieo_mam, v=>{c.gieo_mam=v;touch();})),
    field('Dẫn tới (mắt xích kế)', selectEl([['','—'],...slOpt()], c.dan_toi, v=>{c.dan_toi=v;touch();}))
  ));
  return block;
}

/* ───────────────────────── STORYLET EDITOR ───────────────────────── */
function toneLegend() {
  const w = el('div', {class:'legend'});
  for (const [v, l] of TONG) w.append(el('span', {class:'lg'}, el('span', {class:'tone-dot', style:{background:`var(--t-${v})`}}), l));
  return w;
}
function checklistSection() {
  const items = ['Giọng: thì hiện tại, đại từ đúng tuổi, Nguyễn Nhật Ánh/Thạch Lam','Tông khớp route','Hiện tại, mở, người-chơi-làm-chủ; không "kể biết trước"; không gài bi kịch vô cớ','Kết quả là cảnh, không phải thông báo','Nếu phán định: chỉ số ảnh hưởng có telegraph','Nếu mắt xích cổ tích: "ngờ ngợ" có lành (motif khớp, không lộ, không quá mờ)','Nếu slot động: văn mẫu đọc trơn với mọi {tên}','Mức dệt đã đánh dấu','Mô tả cài thông tin, không trang trí suông'];
  return detailsBlock('Checklist trước khi chốt', false, '', el('ul', {class:'checklist'}, ...items.map(i => el('li', null, i))));
}
function dieuKienGlance(dk) {
  const bits = [];
  if (dk.than_phan) bits.push(label(THAN_PHAN, dk.than_phan));
  if (dk.giai_doan) bits.push(label(GIAI_DOAN, dk.giai_doan).split(' ')[0]);
  if (Array.isArray(dk.tuoi) && (dk.tuoi[0]!=null||dk.tuoi[1]!=null)) bits.push('tuổi ' + (dk.tuoi[0]??'') + '–' + (dk.tuoi[1]??''));
  if (dk.nghe) bits.push(label(NGHE, dk.nghe));
  if (dk.vi_tri) bits.push('@' + dk.vi_tri);
  if (dk.co_oan_gia) bits.push('oan gia');
  if ((dk.flag_can||[]).length) bits.push('cần:' + dk.flag_can.join('/'));
  if ((dk.flag_cam||[]).length) bits.push('cấm:' + dk.flag_cam.join('/'));
  if (dk.requires_title) bits.push('DH:' + dk.requires_title);
  if (dk.requires_charm) bits.push('PH:' + dk.requires_charm);
  return bits.length ? bits.join(' · ') : 'chưa đặt — lá có thể rơi bất kỳ lúc nào';
}
function renderDieuKien(s) {
  const dk = s.dieu_kien;
  const summary = el('span', null, 'Bối cảnh — Điều kiện xuất hiện ',
    el('span', {class:'hint'}, '(Claude lo) '), el('span', {class:'glance'}, '· ' + dieuKienGlance(dk)));
  return detailsBlock(summary, false, 'engine',
    sectionHelp('Lá này <b>xuất hiện khi nào</b>: mỗi năm engine lọc pool theo các ô dưới đây. Để trống ô nào = không ràng buộc ô đó; để trống hết = lá có thể rơi vào bất kỳ lúc nào. Anh cứ bỏ qua khi viết — <b>Claude điền giúp</b> phần này.'),
    el('div', {class:'row'},
      field('Thân phận', selectEl([['','—'],...THAN_PHAN], dk.than_phan, v=>{dk.than_phan=v;touch();})),
      field('Giai đoạn', selectEl([['','—'],...GIAI_DOAN], dk.giai_doan, v=>{dk.giai_doan=v;touch();})),
      field('Tuổi', tuoiRange(dk))
    ),
    el('div', {class:'row'},
      field('Vị trí', selectEl([['','—'],...locOpt()], dk.vi_tri, v=>{dk.vi_tri=v;touch();})),
      field('Nghề', selectEl([['','—'],...NGHE], dk.nghe, v=>{dk.nghe=v;touch();})),
      field('Hôn nhân', selectEl([['','—'],...HON_NHAN], dk.hon_nhan, v=>{dk.hon_nhan=v;touch();}))
    ),
    el('div', {class:'row'},
      field('Của cải', selectEl([['','—'],...CUA_CAI], dk.cua_cai, v=>{dk.cua_cai=v;touch();})),
      field('Sức khỏe', selectEl([['','—'],...SUC_KHOE], dk.suc_khoe, v=>{dk.suc_khoe=v;touch();})),
      field('Thời đại', selectEl([['','—'],...THOI_DAI], dk.thoi_dai, v=>{dk.thoi_dai=v;touch();}))
    ),
    field('Hướng nghiệp (Cân Thiện–Ác kiếp này)', multiCheck(dk.huong_nghiep, HUONG_NGHIEP)),
    el('div', {class:'row'},
      field('Cờ cần (flag_can)', tagsInput(dk.flag_can, ()=>touch())),
      field('Cờ cấm (flag_cam)', tagsInput(dk.flag_cam, ()=>touch()))
    ),
    el('div', {class:'row'},
      field('Yêu cầu danh hiệu', selectEl([['','—'],...titleOpt()], dk.requires_title, v=>{dk.requires_title=v;touch();})),
      field('Yêu cầu phù hộ', selectEl([['','—'],...charmOpt()], dk.requires_charm, v=>{dk.requires_charm=v;touch();}))
    ),
    checkbox('Cần có oan gia tồn đọng (liên-kiếp)', dk.co_oan_gia, v=>{dk.co_oan_gia=v;touch();})
  );
}
function renderEditor() {
  const cont = $('#slEditor'); cont.innerHTML = '';
  const s = state.data.storylets.find(x => x.id === state.selSl);
  if (!s) { cont.append(el('div', {class:'empty'}, 'Chọn một lá bên trái, hoặc tạo lá mới.')); return; }

  if (IS_SEED) cont.append(el('div', {class:'workflow-hint'}, el('b', null, 'Đây là nội dung ví dụ'), ' — xoá thoải mái khi bắt đầu thật. Vòng làm: anh viết ', el('b', null, 'Văn + Lựa chọn'), ' → đặt trạng thái ', el('b', null, '"Chờ Claude"'), ' → Claude điền Điều kiện/hệ quả/2 biến quan hệ → ', el('b', null, '"Chốt"'), '. Phần "Bối cảnh — Điều kiện" cứ bỏ qua, Claude lo.'));

  const idIn = el('input', {type:'text', value:s.id});
  idIn.addEventListener('change', () => {
    const nv = idIn.value.trim(); if (!nv) { idIn.value = s.id; return; }
    const old = s.id; const taken = state.data.storylets.filter(x => x!==s).map(x => x.id);
    const uniq = uniqueId(nv, taken); cascadeRename('storylet', old, uniq);
    s.id = uniq; state.selSl = uniq; idIn.value = uniq; touch(); renderSlList(); renderEditor();
  });
  cont.append(el('div', {class:'card-head'},
    el('div', {class:'id-wrap'}, el('label', null, 'id (ascii_snake_case)'), idIn),
    el('button', {class:'btn small', onclick:()=>dupStorylet(s)}, 'Nhân bản'),
    el('button', {class:'btn small', onclick:()=>delStorylet(s)}, 'Xóa')
  ));

  cont.append(renderDieuKien(s));

  const showNhoKiep = s.muc_det !== 'phang' || (s.van_nho_kiep||'').trim();
  cont.append(el('div', {class:'section'},
    el('h3', null, 'Văn (người chơi đọc)'),
    sectionHelp('Phần "nhìn" của game — <b>thì hiện tại</b>, đại từ tự già theo tuổi (cậu → chàng/nàng → lão). Kể cảnh đang xảy ra, đừng thông báo kết quả ("+1 Thể lực"). Phía dưới: <b>Tông</b> = giọng/route (quyết định màu lá), <b>Loại</b> = kiểu lá, <b>Mức dệt</b> = độ phức tạp quan hệ (phẳng → dệt sâu), <b>Trọng số</b> = càng cao càng dễ được bốc.'),
    textArea(s.van, v=>{s.van=v;touch();}, 'van'),
    showNhoKiep ? field('Văn khi đeo danh hiệu "nhớ kiếp trước" (tùy chọn — doc 06 mẫu D)', textArea(s.van_nho_kiep, v=>{s.van_nho_kiep=v;touch();}, 'van')) : null,
    toneLegend(),
    el('div', {class:'row', style:{marginTop:'14px'}},
      field('Tông', selectEl(TONG, s.tong, v=>{s.tong=v;touch();})),
      field('Loại', selectEl(LOAI, s.loai, v=>{s.loai=v;touch();})),
      field('Mức dệt', selectEl(MUC_DET, s.muc_det, v=>{s.muc_det=v;touch();renderEditor();})),
      field('Trạng thái', selectEl(TRANG_THAI, s.trang_thai, v=>{s.trang_thai=v;touch();}))
    ),
    el('div', {class:'row'},
      field('Trọng số', textInput(s.trong_so, v=>{s.trong_so = v==null?1:v;touch();}, {type:'number'})),
      el('div', {class:'field'}, el('label', null, ' '), checkbox('Một lần / kiếp', s.mot_lan, v=>{s.mot_lan=v;touch();}))
    )
  ));

  cont.append(el('div', {class:'section'},
    el('h3', null, 'Gắn kết'),
    sectionHelp('Nối lá với <b>Tale Thread</b> (chuỗi cổ tích), <b>nhân vật tái dùng</b> (soul), và <b>vật phẩm</b>. Bỏ trống hết nếu là lá đời thường độc lập.'),
    el('div', {class:'row'},
      field('Thuộc Tale Thread', selectEl([['','—'],...threadOpt()], s.thuoc_thread, v=>{s.thuoc_thread=v;touch();})),
      field('Nhân vật (soul)', selectEl([['','—'],['{oan_gia}','{oan_gia} — oan gia (engine rút)'],...soulOpt()], s.character, v=>{s.character=v;touch();}))
    ),
    field('Vật phẩm liên quan (obj_id)', tagsInput(s.vat, ()=>touch()))
  ));

  const sCh = el('div', {class:'section'}, el('h3', null, `Lựa chọn (${s.lua_chon.length})`));
  sCh.append(sectionHelp('Nên có <b>2–4 cách phản ứng</b>. <b>Cứng</b> = luôn hiện. <b>Slot động</b> = engine tự lấp người/nơi từ sổ quan hệ (anh chỉ viết văn mẫu có {ten}/{noi}). Bật <b>"Có phán định"</b> nếu kết quả phụ thuộc chỉ số → hiện khối Thành/Bại. <b>Văn kết quả</b> là cảnh xảy ra sau khi chọn.'));
  const chWrap = el('div'); s.lua_chon.forEach((c, i) => chWrap.append(renderChoice(s, c, i)));
  sCh.append(chWrap);
  sCh.append(el('button', {class:'btn', onclick:()=>{ s.lua_chon.push(blankChoice()); touch(); renderEditor(); }}, '+ thêm lựa chọn'));
  cont.append(sCh);

  cont.append(checklistSection());
  autosizeAll(cont);
}

/* ───────────────────────── THREADS ───────────────────────── */
function renderThList() {
  const c = $('#thList'); c.innerHTML = '';
  if (!state.data.threads.length) { c.append(el('div', {class:'empty'}, 'Chưa có thread nào.')); return; }
  state.data.threads.forEach(t => {
    c.append(el('div', {class:'list-item' + (t.id===state.selTh?' active':''), onclick:()=>{ state.selTh=t.id; renderThList(); renderThEditor(); }},
      el('div', {class:'li-title'}, t.id),
      el('div', {class:'li-meta'}, label(THAN_PHAN, t.garden), '· ' + (t.payoff.so_truyen_entry||''))
    ));
  });
}
function renderThEditor() {
  const cont = $('#thEditor'); cont.innerHTML = '';
  const t = state.data.threads.find(x => x.id === state.selTh);
  if (!t) { cont.append(el('div', {class:'empty'}, 'Chọn hoặc tạo Tale Thread.')); return; }

  const idIn = el('input', {type:'text', value:t.id});
  idIn.addEventListener('change', () => {
    const nv = idIn.value.trim(); if (!nv) { idIn.value = t.id; return; }
    const old = t.id; const taken = state.data.threads.filter(x => x!==t).map(x => x.id);
    const uniq = uniqueId(nv, taken); cascadeRename('thread', old, uniq);
    t.id = uniq; state.selTh = uniq; idIn.value = uniq; touch('threads'); renderThList(); renderThEditor();
  });
  cont.append(el('div', {class:'card-head'}, el('div', {class:'id-wrap'}, el('label', null, 'thread id'), idIn), el('button', {class:'btn small', onclick:()=>delThread(t)}, 'Xóa')));
  cont.append(sectionHelp('Một Tale Thread = chuỗi mắt xích cổ tích nối nhau. Người chơi "ngờ ngợ" nhận ra truyện qua chính lựa chọn của mình; tên truyện reveal ở màn Diêm Vương.'));

  cont.append(el('div', {class:'section'}, el('h3', null, 'Thông tin'),
    sectionHelp('<b>Vườn</b> = thân phận mà thread này thuộc về. <b>Payoff</b> = tên truyện ghi vào Sổ Truyện khi hoàn tất.'),
    el('div', {class:'row'},
      field('Vườn (thân phận)', selectEl([['','—'],...THAN_PHAN], t.garden, v=>{t.garden=v;touch('threads');})),
      field('Sổ truyện (payoff)', textInput(t.payoff.so_truyen_entry, v=>{t.payoff.so_truyen_entry=v;touch('threads');}))
    )));

  cont.append(el('div', {class:'section'}, el('h3', null, 'Châm ngòi (ignition)'),
    sectionHelp('Điều kiện để truyện bắt đầu vọng bóng: thân phận + hoạt động + nơi chốn khớp đúng motif của truyện.'),
    el('div', {class:'row'},
      field('Thân phận (identity)', selectEl([['','—'],...THAN_PHAN], t.ignition.identity, v=>{t.ignition.identity=v;touch('threads');})),
      field('Hoạt động', textInput(t.ignition.activity, v=>{t.ignition.activity=v;touch('threads');})),
      field('Vị trí', selectEl([['','—'],...locOpt()], t.ignition.vi_tri, v=>{t.ignition.vi_tri=v;touch('threads');}))
    )));

  const sSteps = el('div', {class:'section'}, el('h3', null, 'Mắt xích (steps) — chuỗi lá theo thứ tự'));
  sSteps.append(sectionHelp('Các lá tạo nên truyện, theo thứ tự. Trong từng lá, dùng "Dẫn tới" + flag để nối sang mắt xích kế.'));
  const stepsWrap = el('div');
  t.steps.forEach((sid, i) => {
    stepsWrap.append(el('div', {class:'step'},
      el('span', {class:'ord'}, (i+1)+'.'),
      selectEl([['','—'],...slOpt()], sid, v=>{t.steps[i]=v;touch('threads');}),
      el('button', {class:'btn small ghost', onclick:()=>{ if(i>0){ [t.steps[i-1],t.steps[i]]=[t.steps[i],t.steps[i-1]]; touch('threads'); renderThEditor(); } }}, '↑'),
      el('button', {class:'btn small ghost', onclick:()=>{ if(i<t.steps.length-1){ [t.steps[i+1],t.steps[i]]=[t.steps[i],t.steps[i+1]]; touch('threads'); renderThEditor(); } }}, '↓'),
      el('button', {class:'btn small ghost', onclick:()=>{ if(sid && !confirm('Xóa mắt xích này?')) return; t.steps.splice(i,1); touch('threads'); renderThEditor(); }}, '×')
    ));
  });
  sSteps.append(stepsWrap);
  sSteps.append(el('button', {class:'btn', onclick:()=>{ t.steps.push(''); touch('threads'); renderThEditor(); }}, '+ thêm mắt xích'));
  cont.append(sSteps);

  const sFork = el('div', {class:'section'}, el('h3', null, 'Cái rẽ đạo đức (moral_fork)'));
  sFork.append(sectionHelp('Cái rẽ đạo đức của truyện (vd thật thà ↔ tham lam). Mỗi nhánh gắn phần thưởng trait + karma; lựa chọn của người chơi chính là nhánh cổ tích.'));
  const forkWrap = el('div');
  t.moral_fork.forEach((f, i) => {
    forkWrap.append(el('div', {class:'choice'},
      el('div', {class:'row'}, field('Tên nhánh', textInput(f.ten, v=>{f.ten=v;touch('threads');})), field('Lựa chọn (mô tả)', textInput(f.choice, v=>{f.choice=v;touch('threads');}))),
      el('div', {class:'row'}, field('Tặng trait', textInput(f.reward_trait, v=>{f.reward_trait=v;touch('threads');})), field('Karma', textInput(f.karma, v=>{f.karma = v==null?0:v;touch('threads');}, {type:'number'})), field('Branch', textInput(f.branch, v=>{f.branch=v;touch('threads');}))),
      el('button', {class:'btn small ghost', onclick:()=>{ if((f.ten||f.choice) && !confirm('Xóa nhánh này?')) return; t.moral_fork.splice(i,1); touch('threads'); renderThEditor(); }}, '× xóa nhánh')
    ));
  });
  sFork.append(forkWrap);
  sFork.append(el('button', {class:'btn', onclick:()=>{ t.moral_fork.push({ten:'',choice:'',reward_trait:'',karma:0,branch:''}); touch('threads'); renderThEditor(); }}, '+ thêm nhánh'));
  cont.append(sFork);
  autosizeAll(cont);
}

/* ───────────────────────── ENTITY TABLES ───────────────────────── */
function optRef(name) { if (name==='threads') return threadOpt(); if (name==='souls') return soulOpt(); if (name==='locations') return locOpt(); if (name==='objects') return objOpt(); return []; }
function cellControl(row, f, saveName, arr) {
  if (f.idKind) {
    const i = el('input', {type:'text', value: row[f.k]==null?'':row[f.k]});
    i.style.fontFamily = 'ui-monospace,monospace';
    i.addEventListener('change', () => {
      const nv = i.value.trim(); const old = row[f.k]; if (!nv) { i.value = old; return; }
      const taken = (arr||[]).filter(r => r!==row).map(r => r[f.k]);
      const uniq = uniqueId(nv, taken); cascadeRename(f.idKind, old, uniq);
      row[f.k] = uniq; i.value = uniq; saveCollectionDebounced(saveName);
    });
    return i;
  }
  if (f.type === 'tags') { if (!Array.isArray(row[f.k])) row[f.k] = []; return tagsInput(row[f.k], ()=>saveCollectionDebounced(saveName)); }
  if (f.type === 'select') { const opts = typeof f.opt==='string' ? [['','—'],...optRef(f.opt)] : [['','—'],...f.opt]; return selectEl(opts, row[f.k], v=>{row[f.k]=v;saveCollectionDebounced(saveName);}); }
  if (f.long) { return textArea(row[f.k], v=>{row[f.k]=v;saveCollectionDebounced(saveName);}); }
  return textInput(row[f.k], v=>{row[f.k]=v;saveCollectionDebounced(saveName);});
}
function blankRow(fields) { const o = {}; for (const f of fields) o[f.k] = f.type==='tags' ? [] : ''; return o; }
function buildTable(arr, fields, saveName, afterChange) {
  const wrap = el('div', {class:'table-wrap'});
  const table = el('table', {class:'ent'});
  const head = el('tr'); for (const f of fields) head.append(el('th', null, f.label)); head.append(el('th', null, ''));
  table.append(el('thead', null, head));
  const tb = el('tbody');
  arr.forEach((row) => {
    const tr = el('tr');
    for (const f of fields) tr.append(el('td', null, cellControl(row, f, saveName, arr)));
    tr.append(el('td', null, el('button', {class:'btn small ghost', onclick:()=>{ if(confirm('Xóa dòng?')){ const ri = arr.indexOf(row); if (ri>=0) arr.splice(ri,1); saveCollectionDebounced(saveName); afterChange(); } }}, '×')));
    tb.append(tr);
  });
  table.append(tb); wrap.append(table);
  wrap.append(el('div', {class:'ent-actions'}, el('button', {class:'btn primary', onclick:()=>{ arr.push(blankRow(fields)); saveCollectionDebounced(saveName); afterChange(); }}, '+ thêm dòng')));
  return wrap;
}
function renderEntity(name) {
  const def = ENTITY_DEFS[name]; const cont = $('#ent-'+name); cont.innerHTML = '';
  cont.append(el('h2', null, def.title), el('div', {class:'desc'}, def.desc), buildTable(state.data[def.arr], def.fields, def.arr, ()=>renderEntity(name)));
  autosizeAll(cont);
}
function renderLoadout() {
  const cont = $('#ent-loadout'); cont.innerHTML = '';
  cont.append(el('h2', null, 'Loadout — Danh hiệu & Phù hộ'), el('div', {class:'desc'}, 'Danh hiệu (đổi luật phán định) · Phù hộ (mở vườn nội dung). Earn qua chơi; hiệu ứng nhẹ.'));
  cont.append(el('h2', {style:{fontSize:'14px',marginTop:'8px'}}, 'Danh hiệu (Titles)'));
  cont.append(buildTable(state.data.loadout.titles, TITLE_FIELDS, 'loadout', renderLoadout));
  cont.append(el('h2', {style:{fontSize:'14px',marginTop:'18px'}}, 'Phù hộ (Charms)'));
  cont.append(buildTable(state.data.loadout.charms, CHARM_FIELDS, 'loadout', renderLoadout));
  autosizeAll(cont);
}

/* ───────────────────────── CRUD actions ───────────────────────── */
function resetFilters() {
  state.filters = { search:'', than_phan:'', tong:'', muc_det:'', trang_thai:'' };
  const fs = $('#fSearch'); if (fs) fs.value = '';
  ['#fThanPhan','#fTong','#fMucDet','#fTrangThai'].forEach(sel => { const e = $(sel); if (e) e.value = ''; });
}
function newStorylet() {
  resetFilters();
  const s = blankStorylet(uniqueId('la_moi', state.data.storylets.map(x => x.id)));
  state.data.storylets.unshift(s); state.selSl = s.id; touch(); renderSlList(); renderEditor();
}
function dupStorylet(s) {
  const copy = JSON.parse(JSON.stringify(s));
  copy.id = uniqueId(s.id + '_copy', state.data.storylets.map(x => x.id)); copy.trang_thai = 'nhap';
  state.data.storylets.unshift(copy); state.selSl = copy.id; touch(); renderSlList(); renderEditor();
}
function delStorylet(s) { if (!confirm('Xóa lá "' + s.id + '"?')) return; state.data.storylets = state.data.storylets.filter(x => x !== s); state.selSl = state.data.storylets[0] ? state.data.storylets[0].id : null; touch(); renderSlList(); renderEditor(); }
function newThread() { const t = blankThread(); t.id = uniqueId('thread_moi', state.data.threads.map(x => x.id)); state.data.threads.unshift(t); state.selTh = t.id; touch('threads'); renderThList(); renderThEditor(); }
function delThread(t) { if (!confirm('Xóa thread "' + t.id + '"?')) return; state.data.threads = state.data.threads.filter(x => x !== t); state.selTh = state.data.threads[0] ? state.data.threads[0].id : null; touch('threads'); renderThList(); renderThEditor(); }

/* ───────────────────────── IMPORT / EXPORT ───────────────────────── */
function doExport() {
  const blob = new Blob([JSON.stringify(state.data, null, 2)], {type:'application/json'});
  const a = el('a', {href: URL.createObjectURL(blob), download: 'tale-maker-content.json'});
  document.body.append(a); a.click(); a.remove();
}
function doImport(file) {
  const r = new FileReader();
  r.onload = async () => {
    let parsed;
    try { parsed = JSON.parse(r.result); }
    catch (e) { alert('File JSON hỏng: ' + e.message); return; }
    if (!looksLikeContent(parsed)) { alert('File không đúng định dạng Tale Maker (cần object có storylets/threads/…). Hủy nhập để không ghi đè dữ liệu hiện tại.'); return; }
    if (!confirm('Nhập sẽ THAY THẾ toàn bộ nội dung hiện tại. Tiếp tục?')) return;
    state.data = normalize(parsed); IS_SEED = false;
    await saveAll();
    state.selSl = state.data.storylets[0] ? state.data.storylets[0].id : null;
    state.selTh = state.data.threads[0] ? state.data.threads[0].id : null;
    renderAll();
    setStatus('Đã nhập ✓', 'ok');
  };
  r.readAsText(file);
}

/* ───────────────────────── TABS / INIT ───────────────────────── */
function switchTab(name) {
  state.tab = name;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  // render lại tab vừa mở → dropdown luôn tươi + textarea auto-size đúng khi đang hiển thị
  if (name === 'storylets') { renderSlList(); renderEditor(); }
  else if (name === 'threads') { renderThList(); renderThEditor(); }
  else if (ENTITY_DEFS[name]) renderEntity(name);
  else if (name === 'loadout') renderLoadout();
}
function fillSel(sel, opts, key) {
  const s = $(sel); s.innerHTML = '';
  for (const [v, l] of opts) s.append(el('option', {value:v}, l));
  s.addEventListener('change', () => { state.filters[key] = s.value; renderSlList(); });
}
function buildFilterSelects() {
  fillSel('#fThanPhan', [['','Thân phận: tất cả'], ...THAN_PHAN], 'than_phan');
  fillSel('#fTong', [['','Tông: tất cả'], ...TONG], 'tong');
  fillSel('#fMucDet', [['','Mức dệt: tất cả'], ...MUC_DET], 'muc_det');
  fillSel('#fTrangThai', [['','Trạng thái: tất cả'], ...TRANG_THAI], 'trang_thai');
  $('#fSearch').addEventListener('input', e => { state.filters.search = e.target.value; renderSlList(); });
}
function renderAll() {
  renderSlList(); renderEditor(); renderThList(); renderThEditor();
  renderEntity('souls'); renderEntity('locations'); renderEntity('objects'); renderLoadout();
}
function bindUI() {
  $('#btnExport').onclick = doExport;
  $('#btnImport').onclick = () => $('#fileInput').click();
  $('#fileInput').onchange = e => { if (e.target.files[0]) doImport(e.target.files[0]); e.target.value = ''; };
  $('#btnNewSl').onclick = newStorylet;
  $('#btnNewTh').onclick = newThread;
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => switchTab(t.dataset.tab));
  window.addEventListener('beforeunload', flushPending);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persistLocal(); });
}
async function init() {
  await loadAll();
  buildFilterSelects();
  bindUI();
  state.selSl = state.data.storylets[0] ? state.data.storylets[0].id : null;
  state.selTh = state.data.threads[0] ? state.data.threads[0].id : null;
  renderAll();
  if (BLOCK_SAVE) setStatus('⚠ File nội dung hỏng — đã KHÓA ghi để khỏi mất dữ liệu. Sửa content/*.json rồi tải lại.', 'err');
  else setStatus(SERVER ? 'Kết nối server ✓ — tự lưu vào file' : 'Chạy offline — tự lưu ở trình duyệt', SERVER ? 'ok' : '');
}
init();
