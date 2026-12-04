(function(){
  "use strict";
  var config=window.FBG_ADMIN_CONFIG||{};
  var emailForm=document.getElementById("emailForm");
  var otpForm=document.getElementById("otpForm");
  var emailInput=document.getElementById("adminEmail");
  var codeInput=document.getElementById("otpCode");
  var status=document.getElementById("status");
  var requestButton=document.getElementById("requestButton");
  var verifyButton=document.getElementById("verifyButton");
  var loginCard=document.getElementById("loginCard");
  var dashboard=document.getElementById("dashboard");
  var pendingEmail="";
  function message(text,type){status.textContent=text;status.className="status"+(type?" "+type:"")}
  function endpointReady(){
    return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl||"") &&
      typeof config.supabaseAnonKey==="string" && config.supabaseAnonKey.length>20;
  }
  async function callFunction(name,payload){
    var response=await fetch(config.supabaseUrl+"/functions/v1/"+name,{
      method:"POST",
      headers:{"Content-Type":"application/json","apikey":config.supabaseAnonKey,"Authorization":"Bearer "+config.supabaseAnonKey},
      body:JSON.stringify(payload)
    });
    var data={};try{data=await response.json()}catch(_){}
    if(!response.ok)throw new Error(data.error||"No se pudo completar la solicitud.");
    return data;
  }
  emailForm.addEventListener("submit",async function(event){
    event.preventDefault();
    if(!endpointReady()){message("El servicio de autenticación aún no está configurado. Falta conectar el proyecto Supabase.","error");return}
    pendingEmail=emailInput.value.trim().toLowerCase();
    requestButton.disabled=true;requestButton.textContent="Enviando…";message("");
    try{
      await callFunction("admin-request-otp",{email:pendingEmail});
      emailForm.classList.add("hidden");otpForm.classList.remove("hidden");
      message("Si el correo está autorizado, recibirás un código temporal por Telegram.","success");codeInput.focus();
    }catch(error){message(error.message||"No se pudo solicitar el código.","error")}
    finally{requestButton.disabled=false;requestButton.textContent="Enviar código a Telegram"}
  });
  otpForm.addEventListener("submit",async function(event){
    event.preventDefault();
    if(!endpointReady()){message("El servicio de autenticación aún no está configurado.","error");return}
    verifyButton.disabled=true;verifyButton.textContent="Verificando…";message("");
    try{
      var result=await callFunction("admin-verify-otp",{email:pendingEmail,code:codeInput.value.trim()});
      if(!result||result.verified!==true)throw new Error("El código no pudo verificarse.");
      loginCard.classList.add("hidden");dashboard.classList.remove("hidden");
      sessionStorage.setItem("fbgAdminSession","active");
    }catch(error){message(error.message||"Código incorrecto o vencido.","error")}
    finally{verifyButton.disabled=false;verifyButton.textContent="Verificar e ingresar"}
  });
  document.getElementById("backButton").addEventListener("click",function(){
    otpForm.classList.add("hidden");emailForm.classList.remove("hidden");codeInput.value="";message("");emailInput.focus();
  });
  document.getElementById("logoutButton").addEventListener("click",function(){
    sessionStorage.removeItem("fbgAdminSession");dashboard.classList.add("hidden");loginCard.classList.remove("hidden");
    otpForm.classList.add("hidden");emailForm.classList.remove("hidden");codeInput.value="";message("Sesión cerrada en este navegador.");
  });
  if(!endpointReady())message("Configuración pendiente: conecta Supabase para habilitar el acceso seguro.","error");
})();