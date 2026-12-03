// King Cobra - Smart PWA Install Prompt

var deferredPrompt = null;

// 1. Service Worker Register karo
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('./service-worker.js')
      .then(function(registration) { console.log('✅ SW Registered'); })
      .catch(function(err) { console.log('❌ SW Failed', err); });
  });
}

// 2. Chrome se Install prompt capture karo
window.addEventListener('beforeinstallprompt', function(e) {
  e.preventDefault();
  deferredPrompt = e;
  console.log('📱 Install prompt ready');
  
  // Page load hote hi 2 second baad banner show karo
  setTimeout(showInstallBanner, 2000);
});

// 3. Banner Show Function
function showInstallBanner() {
  // Agar already installed hai (Home screen se khula hai) to banner mat dikhao
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
    return; 
  }
  
  // Agar banner pehle se screen par hai to dobara mat banao
  if (document.getElementById('pwa-install-banner')) return;

  var banner = document.createElement('div');
  banner.id = 'pwa-install-banner';
  
  banner.innerHTML = `
    <div style="position:fixed;bottom:85px;left:15px;right:15px;background:#ffffff;border-radius:18px;padding:16px;display:flex;align-items:center;gap:12px;box-shadow:0 15px 35px rgba(108,92,231,0.3);z-index:9999999;border-left:5px solid #6c5ce7;animation:slideUpPWA 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
      
      <div style="width:52px;height:52px;border-radius:14px;background:url('icon-192.png') center/cover #f0f3f8;flex-shrink:0;border:2px solid #6c5ce7;"></div>
      
      <div style="flex:1;">
        <div style="font-size:14px;font-weight:800;color:#2d3748;">Install King Cobra App</div>
        <div style="font-size:11px;color:#718096;">Tap to install on Home Screen</div>
      </div>
      
      <button id="pwa-install-btn" style="background:linear-gradient(135deg,#6c5ce7,#a29bfe);border:none;padding:10px 18px;border-radius:12px;color:#fff;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 5px 15px rgba(108,92,231,0.4);">INSTALL</button>
      
      <button id="pwa-close-btn" style="background:#f0f3f8;border:none;width:32px;height:32px;border-radius:50%;color:#718096;font-size:16px;cursor:pointer;display:flex;justify-content:center;align-items:center;font-weight:bold;">✕</button>
    </div>
    
    <style>
      @keyframes slideUpPWA {
        from { opacity: 0; transform: translateY(50px); }
        to { opacity: 1; transform: translateY(0); }
      }
    </style>
  `;
  
  document.body.appendChild(banner);

  // 4. Close Button Logic (User khud hataye to hi hate)
  document.getElementById('pwa-close-btn').addEventListener('click', function() {
    banner.remove();
  });

  // 5. Install Button Logic
  document.getElementById('pwa-install-btn').addEventListener('click', async function() {
    var btn = this;
    
    if (deferredPrompt) {
      // Asli Install Popup Kholo
      deferredPrompt.prompt();
      var choiceResult = await deferredPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        // Agar user ne install kar liya
        banner.remove();
        localStorage.setItem('pwa_installed', 'true');
        alert('🎉 App successfully installed! Home screen check karein.');
      } else {
        // Agar user ne popup cancel kar diya
        btn.innerText = 'INSTALL';
      }
      deferredPrompt = null;
      
    } else {
      // AGAR CHROME NE POPUP READY NAHI RAKHA (Trick)
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Wait...';
      
      setTimeout(function() {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then(function(res) {
            if (res.outcome === 'accepted') {
              banner.remove();
              alert('🎉 App successfully installed! Home screen check karein.');
            }
            deferredPrompt = null;
          });
        } else {
          // Agar phir bhi na aaye (Netlify preview mode mein hota hai)
          btn.innerText = 'INSTALL';
          // User ko majboori mein guide karo
          var confirmReload = confirm("App install popup load nahi ho paya. Kya aap page reload karke dobara try karna chahte hain?");
          if(confirmReload) {
             window.location.reload();
          }
        }
      }, 1500);
    }
  });
}

// 6. Agar app pehle se install hai to kuch mat karo
window.addEventListener('appinstalled', function() {
  console.log('✅ App installed successfully');
  localStorage.setItem('pwa_installed', 'true');
  var banner = document.getElementById('pwa-install-banner');
  if (banner) banner.remove();
  deferredPrompt = null;
});