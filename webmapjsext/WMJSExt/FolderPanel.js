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
        /*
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
              console.log("DAT",result)
            } 
            var t = Ext.create("webmapjsext.WMJSExt.DataPanel", {
              dataPanelClicked: _this.dataPanelClicked,
              webMapJS: mainWebmapJS.webMapJS,
              
            });
             
            _this.close();
            t.show();
          },
        },*/
        listeners: {
          itemclick: async function (dv, node) {
              _this.setLoading("Cargando vistas previas...");
      
              dataChooserConfiguration = node.get("dataChooserConfiguration");
              var parser = new ol.format.WMSCapabilities();
              const capabilitiesCache = {};
      
              // Icono SVG de enlace/imagen rota incrustado (Data URI)
              const iconoEnlaceRoto = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
                  '<svg xmlns="http://w3.org" width="120" height="100" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
                  '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>' +
                  '<line x1="3" y1="3" x2="21" y2="21"/>' +
                  '<circle cx="8.5" cy="8.5" r="1.5"/>' +
                  '<polyline points="21 15 16 10 5 21"/>' +
                  '</svg>'
              );
      
              const obtenerCapabilities = (serviceURL) => {
                  if (!capabilitiesCache[serviceURL]) {
                      const separador = serviceURL.includes('?') ? '&' : '?';
                      const rl = serviceURL + separador + 'service=WMS&request=GetCapabilities';
      
                      capabilitiesCache[serviceURL] = fetch(rl)
                          .then((response) => {
                              if (!response.ok) {
                                  throw new Error(`Error HTTP ${response.status} en ${rl}`);
                              }
                              return response.text();
                          })
                          .then((xmlText) => parser.read(xmlText));
                  }
                  return capabilitiesCache[serviceURL];
              };
      
              const buscarCapa = (capaObj, nombreBuscado) => {
                  if (!capaObj) return null;
                  if (capaObj.Name === nombreBuscado) return capaObj;
                  if (capaObj.Layer && Array.isArray(capaObj.Layer)) {
                      for (let subCapa of capaObj.Layer) {
                          const encontrada = buscarCapa(subCapa, nombreBuscado);
                          if (encontrada) return encontrada;
                      }
                  }
                  return null;
              };
      
              const obtenerRefTime = (dimObj) => {
                  if (!dimObj || !dimObj.values) return null;
                  return dimObj.values.split(',')[0].split('/')[0].trim();
              };
      
              const calcularTimeConAvance = (dimTimeObj, dimRefTimeObj) => {
                  const primerRefTimeStr = dimRefTimeObj.values.split(',')[0].split('/')[0].trim();
                  const fechaBase = new Date(primerRefTimeStr);
      
                  const ptString = dimTimeObj.values.split('/')[2] || 'PT1H';
                  const match = ptString.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i);
      
                  const horas = parseInt(match[1] || 0, 10);
                  const minutos = parseInt(match[2] || 0, 10);
                  const segundos = parseInt(match[3] || 0, 10);
                  const pasoMs = ((horas * 3600) + (minutos * 60) + segundos) * 1000;
      
                  const seisHorasMs = 6 * 3600 * 1000;
                  const numPasos = Math.max(1, Math.round(seisHorasMs / pasoMs));
                  const fechaFinal = new Date(fechaBase.getTime() + (numPasos * pasoMs));
      
                  return fechaFinal.toISOString().replace(/\.\d{3}Z$/, 'Z');
              };
      
              try {
                  const promesas = dataChooserConfiguration.map(async (item) => {
                      try {
                          if (item.thumbnail.includes("SERVICE=WMS")){
                            const serviceURL = item.service;                           
                            var items=(item.thumbnail.split("&"))
                            var BBOX='BBOX=25,-20,46,10'
                            var WIDTH='WIDTH=400'
                            var HEIGHT='HEIGHT=350'
                            var LAYERS='LAYERS=overlay'
                            var VERSION='VERSION=1.3.0'
                            var CRS='CRS=EPSG:4326'
                            for (var j=0;j<items.length;j++){
                              if (items[j].includes("WIDTH")){
                                WIDTH=items[j]
                              }
                              if (items[j].includes("HEIGHT")){
                                HEIGHT=items[j]
                              }
                              if (items[j].includes("LAYERS")){
                                LAYERS=items[j]
                              }
                              if (items[j].includes("CRS=") || items[j].includes("SRS=") ){
                                CRS=items[j]
                              }
                              if (items[j].includes("VERSION")){
                                VERSION=items[j]
                              }
                              if (items[j].includes("BBOX")){
                                BBOX=items[j]
                              } 
                            } 
                            const separador = serviceURL.includes('?') ? '&' : '?';
                            const capabilities = await obtenerCapabilities(serviceURL);
      
                            const rootLayer = capabilities.Capability.Layer;
                            const capa = buscarCapa(rootLayer, item.layer);
      
                            if (capa) {
                                const queryParts = [
                                    'SERVICE=WMS',
                                    `${VERSION}`,
                                    'REQUEST=GetMap',
                                    `${LAYERS}`,
                                    `${WIDTH}`,
                                    `${HEIGHT}`,
                                    `${CRS}`,
                                    `${BBOX}`,
                                    'FORMAT=image/png',
                                    'TRANSPARENT=TRUE'
                                ];
      
                                if (item.style) {
                                  queryParts.push(`STYLES=${item.style}`);
                                }
      
                                if (capa.Dimension && Array.isArray(capa.Dimension)) {
                                  const dimRefTime = capa.Dimension.find(
                                      (d) => d.name && d.name.toLowerCase() === 'forecast_reference_time'
                                  );
      
                                  if (dimRefTime) {
                                      const valRefTime = obtenerRefTime(dimRefTime);
                                      const dimTime = capa.Dimension.find(
                                          (d) => d.name && d.name.toLowerCase() === 'time'
                                      );
                                      const valTime = dimTime ? calcularTimeConAvance(dimTime, dimRefTime) : null;
      
                                      if (valRefTime) {
                                          queryParts.push(`DIM_FORECAST_REFERENCE_TIME=${valRefTime}`);
                                      }
                                      if (valTime) {
                                          queryParts.push(`TIME=${valTime}`);
                                      }
                                  }
                                }
      
                                item.thumbnail = serviceURL + separador + queryParts.join('&') + '&';
                            } else {
                                item.thumbnail = iconoEnlaceRoto;
                            }
                          } 
                      } catch (errorCapa) {
                          console.warn(`Error en el servicio para la capa "${item.layer}":`, errorCapa);
                          item.thumbnail = iconoEnlaceRoto;
                      }
                  });
      
                  await Promise.all(promesas);
      
                  var t = Ext.create("webmapjsext.WMJSExt.DataPanel", {
                      dataPanelClicked: _this.dataPanelClicked,
                      webMapJS: mainWebmapJS.webMapJS,
                  });
      
                  _this.close();
                  t.show();
      
              } catch (error) {
                  console.error("Error general generando vistas previas WMS:", error);
              } finally {
                  if (_this && !_this.isDestroyed) {
                      _this.setLoading(false);
                  }
              }
          }
      }
      
      
      }),
    });
    webmapjsext.WMJSExt.FolderPanel.superclass.initComponent.apply(
      this,
      arguments
    );
  },
});
