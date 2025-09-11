INSERT INTO industry_code(name,code) values ('서비스업',1) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('제조/화학',2) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('IT/웹/통신',3) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('은행/금융업',4) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('미디어/디자인',5) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('교육업',6) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('의료/제약/복지',7) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('판매/유통',8) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('건설업',9) ON CONFLICT (name) DO NOTHING;
INSERT INTO industry_code(name,code) values ('기관/협회',10) ON CONFLICT (name) DO NOTHING;

INSERT INTO job_code(name,code) values ()