/*global QUnit*/

sap.ui.define([
	"cuprum/zmm_ptplayouts/controller/Main.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Main Controller");

	QUnit.test("onInit creates EV columns before the view inherits i18n", function (assert) {
		const oAppController = new Controller();
		const mModels = {};
		const mTexts = {
			"mainview.virtual.invoice": "Factura",
			"mainview.virtual.client": "Cliente / Parte",
			"mainview.virtual.figure": "Figura"
		};
		const oI18n = {
			getResourceBundle: () => ({ getText: sKey => mTexts[sKey] })
		};

		// Reproduce el arranque: i18n existe en el componente, pero no en la vista.
		oAppController.getView = () => ({
			getModel: sName => mModels[sName],
			setModel: (oModel, sName) => { mModels[sName] = oModel; }
		});
		oAppController.getOwnerComponent = () => ({
			getModel: sName => sName === "i18n" ? oI18n : undefined
		});

		try {
			oAppController.onInit();
			const aColumns = mModels.veColumnsModel.getData();
			assert.strictEqual(mModels.i18n, undefined, "La vista no necesita heredar i18n antes de onInit");
			assert.ok(mModels.requestModel, "Se inicializa el modelo de filtros");
			assert.deepEqual(aColumns.slice(0, 6).map(oColumn => oColumn.property),
				["Folio", "Fecha", "Ebeln", "idnlf", "Parnr", "FiguraDesc"],
				"Se conservan los campos nuevos y el orden de Excel EV");
			assert.deepEqual([aColumns[0].label, aColumns[3].label, aColumns[5].label],
				["Factura", "Cliente / Parte", "Figura"], "Las etiquetas se obtienen del i18n del componente");
		} finally {
			Object.values(mModels).forEach(oModel => oModel.destroy());
			oAppController.destroy();
		}
	});

	QUnit.test("normalizes EV FigureDesc from the first slash", function (assert) {
		const oAppController = new Controller();
		const aRows = oAppController._normalizeVirtualFigureDescriptions([{
			FiguraDesc: "Perfil / Figura visible"
		}, {
			FiguraDesc: "Sin separador"
		}, {
			FiguraDesc: "/ Figura desde el inicio"
		}]);

		assert.deepEqual(aRows.map(oRow => oRow.FiguraDesc), [
			"/ Figura visible",
			"Sin separador",
			"/ Figura desde el inicio"
		], "Tabla y Excel reciben el segmento de FiguraDesc desde el slash");
		oAppController.destroy();
	});

});
