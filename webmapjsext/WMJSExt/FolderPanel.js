Ext.define("webmapjsext.WMJSExt.FolderPanel", {
  extend: "Ext.window.Window",
  alias: "WMJSExtFolderPanel",

  initComponent: function () {
    var _this = this;

    DataFolderModel = Ext.define("DataFolderModel",{
      extend: "Ext.data.Model",
      fields:[
       {name: "title"},
       {name: "abs"}, 
       {name: "thumbnail" },
       {name: "dataChooserConfiguration"},   
      ], 
    });
    
    var store = Ext.create("Ext.data.Store", {
      model: "DataFolderModel",
      data: dataChooserConfigurationFolder,
    });

    //window.alert(dataChooserConfigurationFolder[0].dataChooserConfiguration[0].title);
    //window.alert(dataChooserConfigurationFolder[1].dataChooserConfiguration[0].title);
    /*
    for (var j=0;j<dataChooserConfigurationFolder.length;j++){
      for (var k=0;k<dataChooserConfigurationFolder[j].dataChooserConfiguration.length;k++){ 
      //console.log("DATACHH",dataChooserConfigurationFolder[j].dataChooserConfiguration[k].service )
      var ServiceURL=dataChooserConfigurationFolder[j].dataChooserConfiguration[k].service
      var parser = new ol.format.WMSCapabilities();
      var separador = ServiceURL.includes('?') ? '&' : '?';
      var rl = ServiceURL + separador + 'service=WMS&request=GetCapabilities';
      const response = await fetch(rl);
      const text = await response.text();
      const result = parser.read(text);
      var capLayers = result.Capability.Layer.Layer;
      for (var z = 0; z < capLayers.length; z++) {
        for (var i=0;i<capLayers[z].Dimension.length;i++){
          if (capLayers[z].Dimension[i].name=="time"){
            var dim=capLayers[z].Dimension[i].values.split("/") 
            var PT=dim[dim.length-1]
            console.log("PT ",PT)
          } 
          if (capLayers[z].Dimension[i].name=="forecast_reference_time"){
            var f_r_time_arr=capLayers[z].Dimension[i].values.split(",")
            //var f_r_time=f_r_time_arr[f_r_time_arr.length-1] 
            f_r_time=f_r_time_arr[0]
            console.log("f_r_time",f_r_time)
          }
        } 
      }
      //var thumb=store.data.items[j].data.thumbnail+"&time"
      //store.data.items[j].data.thumbnail=thumb
      } 
    } 
    */
    Ext.apply(this, {
      title: "Selector",
      width: $(window).width() * 0.8,
      height: $(window).height() * 0.8,
      autoDestroy: true,
      modal: true,
      autoScroll: true,
      id: "images-view",
      buttons: [
        {
          scale: "large",
          text: "CLOSE",
          handler: function () {
            _this.close();
          },
        },
      ],
      items: Ext.create("Ext.view.View", {
        store: store,
        tpl: [
          '<tpl for=".">',
          '<div class="thumb-wrap" id="{title}">',
          '<div class="thumb"><img src="{thumbnail}" title="{abs}"></div>',
          '<span class="x-editable">{title}</span></div>',
          "</tpl>",
          '<div class="x-clear"></div>',
        ],
        trackOver: true,
        overItemCls: "x-item-over",
        itemSelector: "div.thumb-wrap",
        emptyText: "No images to display",
        listeners: {
          itemclick: async function (dv, node) {
            //title: node.get("title"), 
            //thumbnail: node.get("thumbnail"),
            dataChooserConfiguration = node.get("dataChooserConfiguration");
            for (var j=0;j<dataChooserConfiguration.length;j++){
              var ServiceURL=dataChooserConfiguration[j].service
              var parser = new ol.format.WMSCapabilities();
              var separador = ServiceURL.includes('?') ? '&' : '?';
              var rl = ServiceURL + separador + 'service=WMS&request=GetCapabilities';
              const response = await fetch(rl);
              const text = await response.text();
              const result = parser.read(text);
              //console.log("DAT",result)
            } 
            var t = Ext.create("webmapjsext.WMJSExt.DataPanel", {
              dataPanelClicked: _this.dataPanelClicked,
              webMapJS: mainWebmapJS.webMapJS,
              
            });
             
            _this.close();
            t.show();
          },
        },
      }),
    });
    webmapjsext.WMJSExt.FolderPanel.superclass.initComponent.apply(
      this,
      arguments
    );
  },
});
