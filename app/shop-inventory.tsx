'use client';
import {useState} from 'react';
import {toast} from 'sonner';
import {useClinic} from '@/lib/vet-context';
import {money, type RecordData} from '@/lib/vet-data';
import {Badge,Panel} from './vet-app';
import {Btn,DataTable,Heading,PageTabs} from './ui';

export function ShopOperations(){
 const {data,unit,open,save}=useClinic();const [busy,setBusy]=useState('');
 const currency=(value:number)=>money(value,data.settings[0]?.country||'');
 const orderCurrency=(order:RecordData)=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:order.currency||'USD'}).format(Number(order.total||0))}catch{return currency(Number(order.total||0))}};
 const items=data.inventory.filter(item=>item.category==='Produtos');
 const orders=[...(data.shopOrders||[])].sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 async function changeProduct(item:RecordData,archived:boolean){setBusy(item.id);try{await save('inventory',{...item,archived,saleVisibility:'Oculto'});toast.success(archived?'Produto removido do catálogo e arquivado.':'Produto restaurado. Publique-o para aparecer no app.')}catch{}finally{setBusy('')}}
 async function changeOrder(order:RecordData,status:string){setBusy(order.id);try{await save('shopOrders',{id:order.id,status,unit:order.unit})}catch{}finally{setBusy('')}}
 return <div style={{marginTop:26}}><Heading title="Loja no app" description="Escolha os produtos à venda e acompanhe os pedidos de cada unidade." action={<Btn primary onClick={()=>open('inventory')}>Adicionar produto</Btn>}/>
 <PageTabs tabs={[{id:'catalog',label:`Catálogo (${items.filter(i=>i.saleVisibility==='Publicado'&&!i.archived).length})`,content:<Panel title="Produtos para encomenda" subtitle="Apenas itens publicados, em estoque e dentro da validade aparecem no aplicativo."><DataTable rows={items} pageSize={12} columns={[
  {label:'Produto',render:i=><div className="table-stack"><b>{i.name}</b><small>{i.saleDescription||i.batch}</small></div>},
  {label:'Unidade',render:i=>i.unit||data.units[0]?.name||'—'},
  {label:'Preço / estoque',render:i=><div className="table-stack"><b>{currency(Number(i.price))}</b><small>{i.quantity} em estoque</small></div>},
  {label:'No app',render:i=><Badge>{i.archived?'Arquivado':i.saleVisibility==='Publicado'?'Publicado':'Oculto'}</Badge>},
  {label:'Ações',render:i=><div className="actions"><button className="text-btn" onClick={()=>open('inventory',i)}>Editar</button><button className="text-btn" disabled={busy===i.id} onClick={()=>void changeProduct(i,!i.archived)}>{i.archived?'Restaurar':'Remover'}</button></div>}
 ]}/></Panel>},{id:'orders',label:`Pedidos (${orders.filter(o=>o.status==='Novo').length} novos)`,content:<Panel title="Pedidos do aplicativo" subtitle="Pedidos reservam o estoque imediatamente. O pagamento é combinado diretamente com a loja."><DataTable rows={orders} pageSize={12} columns={[
  {label:'Recebido',render:o=><div className="table-stack"><b>{new Date(o.createdAt).toLocaleString()}</b><small>{o.id.slice(0,8)}</small></div>},
  {label:'Cliente / unidade',render:o=><div className="table-stack"><b>{o.customerName}</b><small>{o.customerEmail} · {o.unit}</small></div>},
  {label:'Itens',render:o=><div className="table-stack">{(o.items||[]).map((line:any)=><span key={line.productId}>{line.quantity} × {line.name}</span>)}</div>},
  {label:'Entrega',render:o=><div className="table-stack"><b>{o.fulfillment==='delivery'?'Entrega':'Retirada'}</b><small>{o.address||'Na loja'}</small><small>{o.notes||''}</small></div>},
  {label:'Total / status',render:o=><div className="table-stack"><b>{orderCurrency(o)}</b><Badge>{o.status}</Badge></div>},
  {label:'Ações',render:o=><div className="actions">{!['Concluído','Cancelado'].includes(o.status)&&<><Btn disabled={busy===o.id} onClick={()=>void changeOrder(o,o.status==='Novo'?'Em preparo':o.fulfillment==='delivery'?'Saiu para entrega':'Pronto para retirada')}>{o.status==='Novo'?'Preparar':o.fulfillment==='delivery'?'Saiu para entrega':'Pronto'}</Btn><Btn disabled={busy===o.id} onClick={()=>void changeOrder(o,'Concluído')}>Concluir</Btn><button className="text-btn" disabled={busy===o.id} onClick={()=>void changeOrder(o,'Cancelado')}>Cancelar</button></>}</div>}
 ]}/></Panel>}]} />
 {unit==='Todas as unidades'&&<p className="form-hint">Selecione uma unidade no topo do painel antes de editar produtos ou pedidos. Cada pedido pertence a uma única unidade.</p>}
 </div>
}
