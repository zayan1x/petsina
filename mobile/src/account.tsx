import React,{useState} from 'react';
import {ActivityIndicator,KeyboardAvoidingView,Platform,ScrollView,StyleSheet,View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {LocalizedInput as TextInput,LocalizedPressable as Pressable,LocalizedText as Text,LanguagePicker} from './i18n';
import {Icon,colors} from './ui';
import {accountLogin,accountGoogleLogin,accountVerify,accountResendVerification,accountReset,accountLogout,accountDelete} from './firebase';
import {useProfilePreferences} from './profile-preferences';
import {CountryPicker} from './region-picker';

function AccountButton({title,onPress,disabled,busy,primary=false}:{title:string;onPress:()=>void;disabled?:boolean;busy?:boolean;primary?:boolean}){
 const dark=useProfilePreferences().preferences.appearance==='dark';
 return <Pressable accessibilityRole="button" accessibilityState={{disabled:!!disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,primary?styles.primaryButton:styles.softButton,dark&&!primary&&{backgroundColor:'#202532',borderColor:'#343a49'},{opacity:disabled?(primary?1:.48):pressed?.78:1,transform:[{scale:pressed?.985:1}]}]}>
  {primary&&<LinearGradient pointerEvents="none" colors={disabled?(dark?['#363455','#2c2b45']:['#e4e2fb','#d6d3f6']):['#9690f7','#7771e8']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>}
  {busy?<ActivityIndicator color={primary?'#fff':colors.primary}/>:<Text style={[styles.buttonText,primary&&(disabled?styles.primaryButtonDisabledText:styles.primaryButtonText),dark&&primary&&disabled&&{color:'#aaa6d8'}]}>{title}</Text>}
 </Pressable>
}

function GoogleButton({onPress,disabled,busy}:{onPress:()=>void;disabled?:boolean;busy?:boolean}){
 const dark=useProfilePreferences().preferences.appearance==='dark';
 return <Pressable accessibilityRole="button" accessibilityLabel="Continuar com Google" accessibilityState={{disabled:!!disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.googleButton,dark&&{backgroundColor:'#202532',borderColor:'#343a49'},{opacity:disabled?.48:pressed?.78:1,transform:[{scale:pressed?.985:1}]}]}>{busy?<ActivityIndicator color="#4285f4"/>:<><View style={styles.googleIcon}><Icon name="logo-google" size={19} color="#4285f4"/></View><Text style={styles.googleText}>Continuar com Google</Text></>}</Pressable>
}

export function AccountFlow({onReady,onCode,onDemo}:{onReady:(token:string,country?:string,area?:string)=>Promise<void>;onCode:()=>void;onDemo:()=>void}){
 const dark=useProfilePreferences().preferences.appearance==='dark';
 const [create,setCreate]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[country,setCountry]=useState<string>(''),[area,setArea]=useState(''),[showPassword,setShowPassword]=useState(false),[verify,setVerify]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[remove,setRemove]=useState(false),[focus,setFocus]=useState<'email'|'password'|null>(null);
 async function run(action:()=>Promise<void>){if(busy)return;setBusy(true);setMessage('');try{await action()}catch{setMessage('Não foi possível acessar sua conta. Confira os dados e tente novamente.')}finally{setBusy(false)}}
 async function submit(){await accountLogin(email,password,create);const token=await accountVerify();if(token)await onReady(token,create?country:undefined,area);else setVerify(true)}
 const valid=!busy&&!!email.trim()&&(create?password.length>=8&&!!country:!!password.length);
 return <KeyboardAvoidingView style={[styles.root,dark&&{backgroundColor:'#10131c'}]} behavior={Platform.OS==='ios'?'padding':undefined}>
  <LinearGradient colors={dark?['#171b27','#10131c','#132125']:['#eee9ff','#fbfaff','#edf8f8']} locations={[0,.58,1]} style={StyleSheet.absoluteFill}/>
  <View pointerEvents="none" style={[styles.topOrb,dark&&{backgroundColor:'#ffffff12'}]}/><View pointerEvents="none" style={[styles.bottomOrb,dark&&{backgroundColor:'#315d6240'}]}/>
  <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
   <View style={styles.hero}>
    <View style={styles.paw}><Icon name="paw" size={37} color="#8885ee"/></View>
    <Text style={styles.eyebrow}>SUA CONTA PETSINA</Text>
    <Text style={styles.title}>{verify?'Confirme seu e-mail':create?'O cuidado começa com você.':'Seus companheiros, seu espaço.'}</Text>
    <Text style={styles.subtitle}>{verify?'Enviamos um link de confirmação. Abra seu e-mail e depois volte para continuar.':create?'Crie sua conta para reunir seus pets e conectar os lugares que cuidam deles.':'Entre na sua conta para conectar seus pets e os estabelecimentos que cuidam deles.'}</Text>
   </View>
   <View style={[styles.formCard,dark&&{backgroundColor:'#191e2a',borderColor:'#303747'}]}>
    {verify?<>
     <View style={styles.mailBadge}><Icon name="mail-open-outline" size={27} color={colors.primary}/></View><Text verbatim style={styles.accountEmail}>{email}</Text>
     <Text style={styles.verifyHelp}>O e-mail pode levar alguns minutos. Confira também as pastas Spam e Promoções.</Text>
     <AccountButton title="Já confirmei meu e-mail" primary busy={busy} disabled={busy} onPress={()=>void run(async()=>{const token=await accountVerify();if(token)await onReady(token,create?country:undefined,area);else setMessage('Seu e-mail ainda não foi confirmado.')})}/>
     <AccountButton title="Reenviar e-mail de confirmação" disabled={busy} onPress={()=>void run(async()=>{await accountResendVerification();setMessage('Enviamos um novo e-mail de confirmação.')})}/>
     <AccountButton title="Usar outra conta" disabled={busy} onPress={()=>void run(async()=>{await accountLogout();setVerify(false);setPassword('')})}/><AccountButton title="Excluir esta conta" disabled={busy} onPress={()=>setRemove(true)}/>
    </>:<>
     {create&&<><CountryPicker value={country} onChange={setCountry}/><TextInput accessibilityLabel="State, province or region" placeholder="State, province or region (optional)" value={area} onChangeText={setArea} maxLength={80} style={styles.inputWrap}/></>}
     <GoogleButton busy={busy} disabled={busy||create&&!country} onPress={()=>void run(async()=>{const token=await accountGoogleLogin();await onReady(token,create?country:undefined,area)})}/>
     <View style={styles.orRow}><View style={styles.orLine}/><Text style={styles.orText}>OU USE E-MAIL E SENHA</Text><View style={styles.orLine}/></View>
     <View style={[styles.inputWrap,dark&&{backgroundColor:'#202532',borderColor:'#3a4050'},focus==='email'&&styles.inputFocused]}><Icon name="mail-outline" size={19} color={focus==='email'?colors.primary:'#9a98aa'}/><TextInput style={styles.input} placeholder="Seu e-mail" accessibilityLabel="Seu e-mail" autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} onFocus={()=>setFocus('email')} onBlur={()=>setFocus(null)}/></View>
     <View style={[styles.inputWrap,dark&&{backgroundColor:'#202532',borderColor:'#3a4050'},focus==='password'&&styles.inputFocused]}><Icon name="lock-closed-outline" size={19} color={focus==='password'?colors.primary:'#9a98aa'}/><TextInput style={styles.input} placeholder="Senha" accessibilityLabel="Senha" secureTextEntry={!showPassword} autoComplete={create?'new-password':'current-password'} value={password} onChangeText={setPassword} onFocus={()=>setFocus('password')} onBlur={()=>setFocus(null)} onSubmitEditing={()=>valid&&void run(submit)}/><Pressable accessibilityRole="button" accessibilityLabel={showPassword?'Ocultar senha':'Mostrar senha'} hitSlop={10} onPress={()=>setShowPassword(value=>!value)} style={styles.eye}><Icon name={showPassword?'eye-off-outline':'eye-outline'} size={20} color="#8d8b9f"/></Pressable></View>
     {create&&<Text style={styles.passwordHint}>Use pelo menos 8 caracteres.</Text>}
     <AccountButton title={create?'Criar minha conta':'Entrar na minha conta'} primary busy={busy} disabled={!valid} onPress={()=>void run(submit)}/><AccountButton title={create?'Já tenho uma conta':'Quero criar uma conta'} disabled={busy} onPress={()=>{setCreate(!create);setMessage('')}}/><AccountButton title="Esqueci minha senha" disabled={busy||!email.trim()} onPress={()=>void run(async()=>{await accountReset(email);setMessage('Se houver uma conta com esse e-mail, você receberá as instruções.')})}/>
    </>}
    {!!message&&<View style={[styles.message,dark&&styles.messageDark]}><Icon name="information-circle-outline" size={19} color={dark?'#b6b2ff':colors.primary}/><Text accessibilityRole="alert" style={[styles.messageText,dark&&styles.messageTextDark]}>{message}</Text></View>}
    {remove&&<View style={styles.removeBox}><Text style={styles.removeText}>Excluir sua conta PetSINA? Os registros clínicos permanecem com a clínica.</Text><AccountButton title="Confirmar exclusão da conta" disabled={busy} onPress={()=>void run(async()=>{await accountDelete();setRemove(false);setVerify(false);setPassword('')})}/><AccountButton title="Cancelar" onPress={()=>setRemove(false)}/></View>}
   </View>
   <AccountButton title="Entrar com código da clínica" disabled={busy} onPress={onCode}/><AccountButton title="Conhecer o app" disabled={busy} onPress={onDemo}/><View style={[styles.languageCard,dark&&{backgroundColor:'#191e2a',borderColor:'#303747'}]}><LanguagePicker/></View>
  </ScrollView>
 </KeyboardAvoidingView>
}

const shadow={shadowColor:'#66549b',shadowOffset:{width:0,height:10},shadowOpacity:.11,shadowRadius:22,elevation:5};
const styles=StyleSheet.create({
 root:{flex:1,backgroundColor:'#eee9ff'},content:{paddingHorizontal:26,paddingTop:42,paddingBottom:48,gap:18},topOrb:{position:'absolute',width:370,height:430,borderRadius:190,backgroundColor:'#ffffff72',right:-145,top:-100,transform:[{rotate:'-8deg'}]},bottomOrb:{position:'absolute',width:340,height:340,borderRadius:170,backgroundColor:'#d7eeee88',left:-120,bottom:-155},
 hero:{gap:14,paddingBottom:4},paw:{width:52,height:52,justifyContent:'center'},eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:2.4,color:'#77758b'},title:{fontSize:31,fontWeight:'800',lineHeight:38,letterSpacing:-1.05,color:'#27273f',marginTop:8},subtitle:{fontSize:13,color:'#76758a',lineHeight:21,maxWidth:430},
 formCard:{...shadow,gap:14,padding:20,borderRadius:26,backgroundColor:'#ffffffd9',borderWidth:1,borderColor:'#ffffff',overflow:'hidden'},inputWrap:{minHeight:54,borderRadius:15,borderWidth:1,borderColor:'#dfe3df',backgroundColor:'#ffffffd8',paddingHorizontal:16,flexDirection:'row',alignItems:'center',gap:10},inputFocused:{borderColor:'#aaa5f3',shadowColor:'#8885ee',shadowOpacity:.12,shadowRadius:8,elevation:2},input:{flex:1,minHeight:52,fontSize:15,color:colors.ink,paddingVertical:12},eye:{width:34,height:44,alignItems:'center',justifyContent:'center'},passwordHint:{fontSize:11,color:'#838196',marginTop:-7,marginLeft:4},
 googleButton:{...shadow,minHeight:54,borderRadius:16,borderWidth:1,borderColor:'#dfe3df',backgroundColor:'#fff',paddingHorizontal:16,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:11},googleIcon:{width:24,height:24,alignItems:'center',justifyContent:'center'},googleText:{fontSize:14,fontWeight:'700',color:'#353548'},orRow:{flexDirection:'row',alignItems:'center',gap:10,marginVertical:1},orLine:{height:1,flex:1,backgroundColor:'#dedee8'},orText:{fontSize:8,fontWeight:'800',letterSpacing:1.15,color:'#8a899b'},
 button:{...shadow,minHeight:53,borderRadius:16,alignItems:'center',justifyContent:'center',paddingHorizontal:18,paddingVertical:14,overflow:'hidden'},primaryButton:{backgroundColor:'#8885ee',shadowColor:'#6257c9',shadowOpacity:.24},softButton:{backgroundColor:'#f9f7ffdd',borderWidth:1,borderColor:'#ffffff'},buttonText:{fontSize:14,fontWeight:'700',color:'#7771e8',textAlign:'center'},primaryButtonText:{color:'#fff'},primaryButtonDisabledText:{color:'#716d91'},
 languageCard:{...shadow,padding:20,borderRadius:26,backgroundColor:'#ffffffd9',borderWidth:1,borderColor:'#fff'},message:{borderRadius:14,backgroundColor:'#f0edff',borderWidth:1,borderColor:'#ded9ff',padding:13,flexDirection:'row',alignItems:'flex-start',gap:9},messageDark:{backgroundColor:'#252a3a',borderColor:'#444b63'},messageText:{flex:1,fontSize:12,lineHeight:18,fontWeight:'600',color:'#5d5a78'},messageTextDark:{color:'#dedcff'},removeBox:{gap:10,paddingTop:4},removeText:{fontSize:13,lineHeight:20,color:colors.ink},mailBadge:{width:54,height:54,borderRadius:18,alignItems:'center',justifyContent:'center',alignSelf:'center',backgroundColor:'#efedff'},accountEmail:{fontSize:14,fontWeight:'700',color:colors.ink,textAlign:'center'},verifyHelp:{fontSize:12,lineHeight:18,color:'#716f83',textAlign:'center',marginBottom:2},
});
