Ext.define("webmapjsext.WMJSExt.DataPanel", {
  extend: "Ext.window.Window",
  alias: "WMJSExtDataPanel",
  initComponent: function () {
    var _this = this;
    var parentDataPanelClicked = this.dataPanelClicked;

    // Inyectamos el CSS del spinner una sola vez
    if (!Ext.get("wms-thumb-spinner-css")) {
      Ext.util.CSS.createStyleSheet(
        ".thumb { position: relative; min-height: 120px; background-color: #f4f6f8; display: flex; align-items: center; justify-content: center; }" +
        ".thumb.loading::after { content: ''; position: absolute; top: 50%; left: 50%; width: 28px; height: 28px; margin: -14px 0 0 -14px; border: 3px solid #d0d7de; border-top-color: #0055a5; border-radius: 50%; animation: wms-thumb-spin 0.8s linear infinite; }" +
        "@keyframes wms-thumb-spin { to { transform: rotate(360deg); } }",
        "wms-thumb-spinner-css"
      );
    }

    // SVG de enlace roto para fallback en caso de error 500 al cargar la imagen GetMap
    var brokenLinkSvg = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
      '<svg xmlns="http://w3.org" width="120" height="100" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>' +
      '<line x1="3" y1="3" x2="21" y2="21"/>' +
      '<circle cx="8.5" cy="8.5" r="1.5"/>' +
      '<polyline points="21 15 16 10 5 21"/>' +
      '</svg>'
    );

    DataSelectorModel = Ext.define("DataSelectorModel", {
      extend: "Ext.data.Model",
      fields: [
        { name: "title" },
        { name: "abs" },
        { name: "thumbnail" },
        { name: "service" },
        { name: "layer" },
        { name: "style" },
        { name: "srs" },
        { name: "bbox" },
        { name: "baselayerservice" },
        { name: "baselayername" },
        { name: "opacity" },
      ],
    });

    var store = Ext.create("Ext.data.Store", {
      model: "DataSelectorModel",
      data: dataChooserConfiguration,
    });

    var showAddCustomWMSWindow = function (dataPanelClicked, webMapJS) {
      var customWMSWindow;
      var submitCustomWMSURL = function (webMapJS) {
        var value = customWMSWindow
          .getComponent("AddCustomWMSPanel")
          .getComponent("customwmsurltextarea")
          .getValue();

        value = WMJScheckURL(value);
        if (value.length < 5) {
          alert("Invalid url given.");
          return;
        }
        try {
          Ext.state.Manager.set("formFieldValues", value);
        } catch (e) {
          console.log(e);
        }
        var readyFunction = function (layerpanel, webmapjs) {
          if (isDefined(layerpanel)) {
            if (layerpanel.WMJSLayer.hasError) {
              var t = new WMJSTimer();
              t.init(10, function () {
                Ext.Msg.alert(
                  I18n.unable_to_connect_server.text,
                  I18n.unable_to_connect_server.text +
                    "<br/><br/>" +
                    layerPanel.WMJSLayer.lastError
                );
              });
            } else {
              customWMSWindow.hide();
            }
          } else {
            customWMSWindow.hide();
          }
        };
        _this.layerPanel = dataPanelClicked({
          service: value,
          ready: readyFunction,
        });
      };

      var myTextarea = Ext.create("Ext.form.field.Text", {
        itemId: "customwmsurltextarea",
        emptyText: I18n.enter_wms_version_url.text,
        height: 25,
        margin: 10,
        stateful: true,
        listeners: {
          specialkey: function (f, e) {
            if (e.getKey() == e.ENTER) {
              submitCustomWMSURL(webMapJS);
            }
          },
          afterrender: function (form) {
            var values = Ext.state.Manager.get("formFieldValues");
            if (values) {
              console.log(values);
              myTextarea.setValue(values);
            }
          },
        },
      });

      customWMSWindow = Ext.create("Ext.window.Window", {
        title: I18n.add_custom_service.text,
        width: 620,
        height: 200,
        autoDestroy: true,
        autoScroll: false,
        modal: true,
        layout: "border",
        items: [
          {
            xtype: "panel",
            region: "north",
            layout: "fit",
            border: false,
            itemId: "AddCustomWMSPanel",
            items: [myTextarea],
          },
          {
            xtype: "label",
            margin: 10,
            html:
              "Add your own WMS version 1.1.1 server address in the box above. For example:<br> https://knmi.nl? ",
            region: "center",
          },
        ],
        buttons: [
          {
            text: I18n.add.text,
            handler: function () {
              submitCustomWMSURL(webMapJS);
            },
          },
        ],
      });
      customWMSWindow.show();
    };

    _this.showCustomWMSWindow = function () {
      showAddCustomWMSWindow(_this.dataPanelClicked, _this.webMapJS);
    };

    Ext.apply(this, {
      title: I18n.add_layers_and_services.text,
      width: $(window).width() * 0.8,
      height: $(window).height() * 0.8,
      autoDestroy: true,
      modal: true,
      autoScroll: true,
      id: "images-view",
      buttons: [
        {
          scale: "large",
          text: "BACK",
          handler: function () {
            _this.close();
            var t = Ext.create("webmapjsext.WMJSExt.FolderPanel", {
              dataPanelClicked: parentDataPanelClicked,
              webMapJS: mainWebmapJS.webMapJS,
            });
            t.show();
          },
        },
        {
          scale: "large",
          text: I18n.add_custom_wms_service.text,
          handler: function () {
            _this.close();
            showAddCustomWMSWindow(_this.dataPanelClicked, _this.webMapJS);
          },
        },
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
              '<div class="thumb loading">',
                '<img src="{thumbnail}" title="{abs}" ',
                     'onload="this.parentNode.classList.remove(\'loading\'); this.style.opacity=1;" ',
                     'onerror="this.onerror=null; this.parentNode.classList.remove(\'loading\'); this.src=\'' + brokenLinkSvg + '\'; this.style.opacity=1;" ',
                     'style="opacity: 0; transition: opacity 0.3s ease-in-out;">',
              '</div>',
              '<span class="x-editable">{title}</span>',
            '</div>',
          '</tpl>',
          '<div class="x-clear"></div>',
        ],
        trackOver: true,
        overItemCls: "x-item-over",
        itemSelector: "div.thumb-wrap",
        emptyText: "No images to display",
        listeners: {
          itemclick: function (dv, node) {
            _this.dataPanelClicked({
              title: node.get("title"),
              thumbnail: node.get("thumbnail"),
              service: node.get("service"),
              layer: node.get("layer"),
              srs: node.get("srs"),
              bbox: node.get("bbox"),
              style: node.get("style"),
              baselayerservice: node.get("baselayerservice"),
              baselayername: node.get("baselayername"),
              opacity: node.get("opacity"),
            });

            _this.close();
          },
        },
      }),
    });

    webmapjsext.WMJSExt.DataPanel.superclass.initComponent.apply(
      this,
      arguments
    );
  },
});

