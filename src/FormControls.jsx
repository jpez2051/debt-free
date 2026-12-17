export function Field({label,children}) {
  return <label>{label}{children}</label>
}

export function DateInput({value,onChange,readOnly=false}) {
  const openPicker=event=>{
    if(readOnly)return
    try{event.currentTarget.showPicker?.()}catch{}
  }
  return <input type="date" value={value} onChange={onChange} onClick={openPicker} readOnly={readOnly}/>
}
