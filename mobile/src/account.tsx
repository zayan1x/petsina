import React,{useState} from 'react';
import {ActivityIndicator,KeyboardAvoidingView,Platform,ScrollView,StyleSheet,View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {LocalizedInput as TextInput,LocalizedPressable as Pressable,LocalizedText as Text,LanguagePicker} from './i18n';
import {Icon} from './ui';
import {accountLogin,accountVerify,accountReset,accountLogout,accountDelete} from './firebase';

function AccountButton({title,onPress,disabled,busy,primary=false}:{title:string;onPress:()=>void;disabled?:boolean;busy?:boolean;primary?:boolean}){
 return <Pressable accessibilityRole="button" accessibilityState={{disabled:!!disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,primary?styles.primaryButton:styles.glassButton,{opacity:disabled?.42:pressed?.76:1,transform:[{scale:pressed?.985:1}]}]}>
  {primary&&<LinearGradient pointerEvents="none" colors={['#3dc29a','#16866b']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>}
  {busy?<ActivityIndicator color="#fff"/>:<Text style={[styles.buttonText,primary&&styles.primaryButtonText]}>{title}</Text>}
 </Pressable>
}

export function AccountFlow({onReady,onCode,onDemo}:{onReady:(token:string)=>Promise<void>;onCode:()=>void;onDemo:()=>void}){
 const [create,setCreate]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[verify,setVerify]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[remove,setRemove]=useState(false),[focus,setFocus]=useState<'email'|'password'|null>(null);
 async function run(action:()=>Promise<void>){if(busy)return;setBusy(true);setMessage('');try{await action()}catch{setMessage('Não foi possível acessar sua conta. Confira os dados e tente novamente.')}finally{setBusy(false)}}
 async function submit(){await accountLogin(email,password,create);const token=await accountVerify();if(token)await onReady(token);else setVerify(true)}
 const valid=!busy&&!!email.trim()&&(create?password.length>=8:!!password.length);
 return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS==='ios'?'padding':undefined}>
  <LinearGradient colors={['#131716','#17131e','#0c1715']} locations={[0,.48,1]} style={StyleSheet.absoluteFill}/>
  <LinearGradient pointerEvents="none" colors={['#7950a378','#7950a300']} style={[styles.glow,styles.purpleGlow]}/>
  <LinearGradient pointerEvents="none" colors={['#d09a5959','#d09a5900']} style={[styles.glow,styles.amberGlow]}/>
  <LinearGradient pointerEvents="none" colors={['#12785f72','#12785f00']} style={[styles.glow,styles.greenGlow]}/>
  <LinearGradient pointerEvents="none" colors={['#4350a348','#a6384b00']} style={[styles.glow,styles.blueGlow]}/>
  <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
   <View style={styles.brandRow}><LinearGradient colors={['#39c29a','#137c64']} style={styles.brandMark}><Icon name="paw" size={19} color="#fff"/></LinearGradient><Text verbatim style={styles.brandName}>PetSINA</Text><Text style={styles.bySina}>por SINA</Text></View>
   <View style={styles.hero}>
    <View style={styles.eyebrowRow}><View style={styles.eyebrowLine}/><Text style={styles.eyebrow}>CUIDADO CONECTADO</Text><View style={styles.eyebrowLine}/></View>
    <Text style={styles.title}>{verify?'Confirme seu e-mail':create?'O cuidado começa com você.':'Comece com a gente.'}</Text>
    <Text style={styles.subtitle}>{verify?'Enviamos um link de confirmação. Abra seu e-mail e depois volte para continuar.':create?'Crie sua conta para reunir seus pets e conectar os lugares que cuidam deles.':'Seus pets, suas clínicas e todos os cuidados em um só lugar.'}</Text>
   </View>
   <View style={styles.formCard}>
    <View style={styles.cardSheen}/>
    {verify?<>
     <View style={styles.mailBadge}><Icon name="mail-open-outline" size={26} color="#67d8b8"/></View><Text verbatim style={styles.accountEmail}>{email}</Text>
     <AccountButton title="Já confirmei meu e-mail" primary busy={busy} disabled={busy} onPress={()=>void run(async()=>{const token=await accountVerify();if(token)await onReady(token);else setMessage('Seu e-mail ainda não foi confirmado.')})}/>
     <AccountButton title="Usar outra conta" disabled={busy} onPress={()=>void run(async()=>{await accountLogout();setVerify(false);setPassword('')})}/><AccountButton title="Excluir esta conta" disabled={busy} onPress={()=>setRemove(true)}/>
    </>:<>
     <Text style={styles.continueLabel}>{create?'CRIE SUA CONTA':'CONTINUE COM E-MAIL'}</Text>
     <View style={[styles.inputWrap,focus==='email'&&styles.inputFocused]}><Icon name="mail-outline" size={19} color={focus==='email'?'#65d9b7':'#aaa9b6'}/><TextInput style={styles.input} placeholder="Seu e-mail" placeholderTextColor="#aaa9b6" accessibilityLabel="Seu e-mail" autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} onFocus={()=>setFocus('email')} onBlur={()=>setFocus(null)}/></View>
     <View style={[styles.inputWrap,focus==='password'&&styles.inputFocused]}><Icon name="lock-closed-outline" size={19} color={focus==='password'?'#65d9b7':'#aaa9b6'}/><TextInput style={styles.input} placeholder="Senha" placeholderTextColor="#aaa9b6" accessibilityLabel="Senha" secureTextEntry={!showPassword} autoComplete={create?'new-password':'current-password'} value={password} onChangeText={setPassword} onFocus={()=>setFocus('password')} onBlur={()=>setFocus(null)} onSubmitEditing={()=>valid&&void run(submit)}/><Pressable accessibilityRole="button" accessibilityLabel={showPassword?'Ocultar senha':'Mostrar senha'} hitSlop={10} onPress={()=>setShowPassword(value=>!value)} style={styles.eye}><Icon name={showPassword?'eye-off-outline':'eye-outline'} size={20} color="#aaa9b6"/></Pressable></View>
     {create&&<Text style={styles.passwordHint}>Use pelo menos 8 caracteres.</Text>}
     <AccountButton title={create?'Criar minha conta':'Entrar na minha conta'} primary busy={busy} disabled={!valid} onPress={()=>void run(submit)}/>
     <AccountButton title={create?'Já tenho uma conta':'Quero criar uma conta'} disabled={busy} onPress={()=>{setCreate(!create);setMessage('')}}/>
     <Pressable accessibilityRole="button" disabled={busy||!email.trim()} onPress={()=>void run(async()=>{await accountReset(email);setMessage('Se houver uma conta com esse e-mail, você receberá as instruções.')})} style={({pressed})=>[styles.textButton,{opacity:busy||!email.trim()?.35:pressed?.65:1}]}><Text style={styles.textButtonLabel}>Esqueci minha senha</Text></Pressable>
    </>}
    {!!message&&<View style={styles.message}><Icon name="information-circle-outline" size={19} color="#67d8b8"/><Text accessibilityRole="alert" style={styles.messageText}>{message}</Text></View>}
    {remove&&<View style={styles.removeBox}><Text style={styles.removeText}>Excluir sua conta PetSINA? Os registros clínicos permanecem com a clínica.</Text><AccountButton title="Confirmar exclusão da conta" disabled={busy} onPress={()=>void run(async()=>{await accountDelete();setRemove(false);setVerify(false);setPassword('')})}/><AccountButton title="Cancelar" onPress={()=>setRemove(false)}/></View>}
   </View>
   <View style={styles.divider}><View style={styles.dividerLine}/><Text style={styles.dividerText}>OUTRAS FORMAS DE ENTRAR</Text><View style={styles.dividerLine}/></View>
   <AccountButton title="Entrar com código da clínica" disabled={busy} onPress={onCode}/><AccountButton title="Conhecer o app" disabled={busy} onPress={onDemo}/>
   <View style={styles.languageCard}><LanguagePicker dark/></View>
  </ScrollView>
 </KeyboardAvoidingView>
}

const shadow={shadowColor:'#000',shadowOffset:{width:0,height:14},shadowOpacity:.38,shadowRadius:28,elevation:12};
const styles=StyleSheet.create({
 root:{flex:1,backgroundColor:'#101413',overflow:'hidden'},content:{width:'100%',maxWidth:470,alignSelf:'center',paddingHorizontal:25,paddingTop:28,paddingBottom:46,gap:16},
 glow:{position:'absolute',borderRadius:999},purpleGlow:{width:430,height:430,right:-210,top:-115},amberGlow:{width:390,height:390,left:-210,top:355},greenGlow:{width:410,height:410,left:-170,bottom:-175},blueGlow:{width:400,height:400,right:-230,bottom:80},
 brandRow:{height:54,alignSelf:'center',flexDirection:'row',alignItems:'center',gap:9},brandMark:{width:34,height:34,borderRadius:11,alignItems:'center',justifyContent:'center',shadowColor:'#42d0a6',shadowOpacity:.32,shadowRadius:12,elevation:5},brandName:{fontSize:20,fontWeight:'800',letterSpacing:-.45,color:'#fff'},bySina:{fontSize:9,fontWeight:'700',letterSpacing:1.35,color:'#9ea9a5',textTransform:'uppercase',marginLeft:2},
 hero:{alignItems:'center',gap:13,paddingTop:32,paddingBottom:12},eyebrowRow:{flexDirection:'row',alignItems:'center',gap:10},eyebrowLine:{width:26,height:1,backgroundColor:'#ffffff2e'},eyebrow:{fontSize:9,fontWeight:'800',letterSpacing:2.25,color:'#8bd9c2'},title:{fontFamily:Platform.select({web:'Georgia, serif',ios:'Georgia',default:'serif'}),fontSize:38,fontWeight:'700',lineHeight:44,letterSpacing:-1.35,color:'#fff',textAlign:'center',maxWidth:420},subtitle:{fontSize:13,color:'#b9b9c1',lineHeight:21,textAlign:'center',maxWidth:380},
 formCard:{...shadow,gap:13,padding:18,borderRadius:28,backgroundColor:'#0d1110d9',borderWidth:1,borderColor:'#ffffff24',overflow:'hidden'},cardSheen:{position:'absolute',width:260,height:160,borderRadius:130,backgroundColor:'#ffffff08',right:-70,top:-105,transform:[{rotate:'-12deg'}]},continueLabel:{fontSize:9,fontWeight:'800',letterSpacing:2.05,color:'#aaa9b6',textAlign:'center',marginVertical:2},
 inputWrap:{minHeight:55,borderRadius:28,borderWidth:1,borderColor:'#ffffff2d',backgroundColor:'#ffffff0d',paddingHorizontal:18,flexDirection:'row',alignItems:'center',gap:10},inputFocused:{borderColor:'#58cfae',backgroundColor:'#ffffff14',shadowColor:'#4dd0aa',shadowOpacity:.18,shadowRadius:12,elevation:2},input:{flex:1,minHeight:53,fontSize:15,color:'#fff',paddingVertical:12},eye:{width:34,height:44,alignItems:'center',justifyContent:'center'},passwordHint:{fontSize:11,color:'#aaa9b6',marginTop:-6,marginLeft:10},
 button:{...shadow,minHeight:54,borderRadius:28,alignItems:'center',justifyContent:'center',paddingHorizontal:18,paddingVertical:14,overflow:'hidden'},primaryButton:{backgroundColor:'#209678',borderWidth:1,borderColor:'#6de0bf55'},glassButton:{backgroundColor:'#111514c9',borderWidth:1,borderColor:'#ffffff22'},buttonText:{fontSize:14,fontWeight:'700',color:'#e7e5ee',textAlign:'center'},primaryButtonText:{color:'#fff'},textButton:{minHeight:40,alignItems:'center',justifyContent:'center'},textButtonLabel:{fontSize:13,fontWeight:'700',color:'#aaa6fa'},
 divider:{flexDirection:'row',alignItems:'center',gap:10,marginVertical:3},dividerLine:{height:1,flex:1,backgroundColor:'#ffffff1f'},dividerText:{fontSize:8,fontWeight:'800',letterSpacing:1.45,color:'#8e9295'},languageCard:{...shadow,padding:18,borderRadius:26,backgroundColor:'#0d1110bd',borderWidth:1,borderColor:'#ffffff20'},
 message:{borderRadius:17,backgroundColor:'#2d897029',borderWidth:1,borderColor:'#67d8b833',padding:13,flexDirection:'row',alignItems:'flex-start',gap:9},messageText:{flex:1,fontSize:12,lineHeight:18,color:'#d3dedb'},removeBox:{gap:10,paddingTop:4},removeText:{fontSize:13,lineHeight:20,color:'#f1eff5'},mailBadge:{width:55,height:55,borderRadius:19,alignItems:'center',justifyContent:'center',alignSelf:'center',backgroundColor:'#42caa724',borderWidth:1,borderColor:'#67d8b83a'},accountEmail:{fontSize:14,fontWeight:'700',color:'#fff',textAlign:'center'},
});
