import os,re
def ubah(p,a,b):
    s=open(p,encoding='utf-8').read()
    assert a in s,'tidak ketemu: '+a
    open(p,'w',encoding='utf-8').write(s.replace(a,b,1))
J='app/src/main/java/store/cibili/app/MainActivity.java'
G='app/build.gradle'
n=str(1000+int(os.environ.get('GITHUB_RUN_NUMBER','1')))
g=open(G).read()
g=re.sub(r'versionCode.*','versionCode '+n,g)
if 'signingConfigs' not in g:
    g=g.replace('defaultConfig {',"signingConfigs { debug {\n storeFile file(System.getenv('HOME') + '/cibili.keystore')\n storePassword 'android'\n keyAlias 'androiddebugkey'\n keyPassword 'android'\n } }\n defaultConfig {",1)
open(G,'w').write(g)
ubah(J,'requestPermissions(new String[]{Manifest.permission.CAMERA}, 2);','requestPermissions(new String[]{Manifest.permission.CAMERA}, 2);\n        new Thread(this::perbarui).start();')
ubah(J,'private String readAsset(String file) {','''private String unduhTeks(String url) throws java.io.IOException {
        java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(8000);
        if (c.getResponseCode() != 200) throw new java.io.IOException("gagal");
        try (java.util.Scanner sc = new java.util.Scanner(c.getInputStream(), "UTF-8")) {
            return sc.useDelimiter("\\\\A").next();
        }
    }

    private void perbarui() {
        String repo = "dikkisusandi16/alfastore-app";
        for (String f : new String[]{"faktur.js", "parsial.js", "tampilan.js"}) {
            try (java.io.OutputStream out = new java.io.ByteArrayOutputStream()) {
                String isi = unduhTeks("https://raw.githubusercontent.com/" + repo + "/main/skrip/" + f);
                try (java.io.OutputStream file = openFileOutput(f, MODE_PRIVATE)) { file.write(isi.getBytes("UTF-8")); }
            } catch (Exception e) { }
        }
        try {
            org.json.JSONObject r = new org.json.JSONObject(unduhTeks("https://api.github.com/repos/" + repo + "/releases/latest"));
            long baru = 1000 + Long.parseLong(r.getString("tag_name").substring(1));
            if (baru <= getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode()) return;
            String apk = r.getJSONArray("assets").getJSONObject(0).getString("browser_download_url");
            runOnUiThread(() -> new android.app.AlertDialog.Builder(this)
                .setTitle("🚀 Ada versi baru")
                .setMessage("Unduh, lalu tekan Instal. Tidak perlu uninstall.")
                .setPositiveButton("⬇️ Unduh", (d, i) -> startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(apk))))
                .setNegativeButton("Nanti", null)
                .show());
        } catch (Exception e) { }
    }

    private String readAsset(String file) {
        java.io.File baru = getFileStreamPath(file);
        if (baru.exists() && baru.length() > 0) {
            try { return new String(java.nio.file.Files.readAllBytes(baru.toPath()), "UTF-8"); }
            catch (java.io.IOException e) { }
        }''')

# Link utama bisa diganti dari menu Tampilan, tersimpan sampai diganti lagi
ubah(J,'private static final String HOME','private String HOME')
ubah(J,'super.onCreate(state);','super.onCreate(state);\n        HOME = getSharedPreferences("app", MODE_PRIVATE).getString("home", HOME);')
ubah(J,'"cibili.store".equals(r.getOrigin().getHost())','String.valueOf(Uri.parse(HOME).getHost()).equalsIgnoreCase(r.getOrigin().getHost())')
ubah(J,'"❌ Hapus tema"};','"❌ Hapus tema", "🔒 Ganti link utama"};')
ubah(J,'if (i == 3) { web.reload(); return; }','if (i == 6) { gantiLink(); return; }\n                    if (i == 3) { web.reload(); return; }')
ubah(J,'private void askAddress() {','''private void gantiLink() {
        android.widget.EditText input = new android.widget.EditText(this);
        input.setSingleLine(true);
        input.setText(HOME);
        input.setSelectAllOnFocus(true);
        new android.app.AlertDialog.Builder(this)
            .setTitle("🔒 Link utama")
            .setView(input)
            .setPositiveButton("Simpan & kunci", (a, b) -> {
                String url = input.getText().toString().trim();
                if (url.isEmpty()) return;
                if (!url.contains("://")) url = "https://" + url;
                Uri u = Uri.parse(url);
                if (!"https".equalsIgnoreCase(u.getScheme()) || u.getHost() == null || !u.getHost().contains(".") || url.contains(" ")) {
                    toast("Link tidak valid, harus https");
                    return;
                }
                HOME = u.buildUpon().scheme("https").build().toString();
                getSharedPreferences("app", MODE_PRIVATE).edit().putString("home", HOME).apply();
                web.loadUrl(HOME);
                toast("🔒 Link tersimpan dan terkunci");
            })
            .setNegativeButton("Batal", null)
            .show();
    }

    private void askAddress() {''')
