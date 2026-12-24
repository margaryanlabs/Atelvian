// Only the host view supplies destinations. The menu changes visibility, never access.
export const workspaceToggle=`<label class="av-menu-switch">
 <input type="checkbox" aria-controls="av-sections" aria-label="Toggle workspace navigation">
 <span aria-hidden="true">☰</span><span class="av-wide">Collapse menu</span><span class="av-small">Menu</span>
</label>`;

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const viewports=['desktop','tablet','mobile','fold'];
export const deviceName=id=>id[0].toUpperCase()+id.slice(1);

// Private preview controls have no form owner and add no draft parameters.
export function previewSizes(){
 return `<fieldset class="av-frame-sizes"><legend>Website preview</legend>
  ${viewports.map((id,i)=>`<label><input type="radio" name="av-frame" value="${id}"${i===0?' checked':''}>${deviceName(id)}</label>`).join('')}
  <label><input type="checkbox" id="av-expand"><span>Expand preview</span><span>Exit expanded preview</span></label>
 </fieldset>`;
}

export function brandStudy(name){
 const title=escape(name);
 return `<div class="av-brand-study">
  <div class="av-brand-surface"><div class="av-brand-proof">
   <span aria-hidden="true">${escape(Array.from(name.trim())[0]??'')}</span>
   <strong>${title}</strong><small>Guest privileges · Preview</small>
  </div></div>
  <div><h2>Guest privileges</h2><p>${title}</p>
  <p>Design preview only. No membership, offers or return rates are issued here.</p></div>
 </div>`;
}
