import IPhoneStatusBar from './iphone-status-bar';
export default function IPhonePreview(){return <main className="iphone-preview-stage">
 <p className="iphone-preview-label"><b>PetSINA</b><span>iPhone 15 Pro · prévia do aplicativo</span></p>
 <section className="iphone-device" aria-label="Prévia do aplicativo PetSINA em um iPhone">
  <i className="iphone-side iphone-side-one"/><i className="iphone-side iphone-side-two"/><i className="iphone-side iphone-side-three"/>
  <div className="iphone-screen"><iframe src="/app-cliente/index.html" title="Aplicativo PetSINA para iPhone" allow="web-share"/><IPhoneStatusBar/><div className="iphone-island" aria-hidden="true"/><div className="iphone-home" aria-hidden="true"/></div>
 </section>
 </main>}
