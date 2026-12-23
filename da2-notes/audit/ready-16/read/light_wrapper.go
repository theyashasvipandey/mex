package entries
func OfflineLightCopy(items []Item) ([]Item,error) {
    source:=lightFile{Version:lightVersion}
    for _,it:=range items{source.Items=append(source.Items,lighten(it))}
    lf,err:=decodeLight(encodeLight(source))
    if err!=nil{return nil,err}
    for i:=range lf.Items{
        it:=&lf.Items[i]
        for _,s:=range it.Entry.Scope{
            sc,err:=newScope(s)
            if err!=nil{return nil,err}
            it.Scopes=append(it.Scopes,sc)
        }
    }
    return lf.Items,nil
}
