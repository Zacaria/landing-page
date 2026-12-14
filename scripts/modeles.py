"""Generate the three downloadable workbooks from shared column definitions."""
import json
import re
from datetime import datetime
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parents[1]
MODELS = json.loads((ROOT / 'content/modeles.json').read_text())
OUT = ROOT / 'client/assets/modeles'
EURO = '#,##0.00 "€"'
DATE = 'DD/MM/YYYY'
INPUT = PatternFill('solid', fgColor='FFF6E8')
WARM = PatternFill('solid', fgColor='FFE1AA')
RED = PatternFill('solid', fgColor='FFD4D0')


def validation(sheet, cells, choices):
    rule = DataValidation(type='list', formula1='"' + ','.join(choices) + '"', allow_blank=True)
    sheet.add_data_validation(rule)
    rule.add(cells)


def conditional(sheet, cells, value, fill):
    sheet.conditional_formatting.add(cells, CellIsRule(operator='equal', formula=['"' + value + '"'], fill=fill))


def generate(model, kind):
    book = Workbook()
    book.properties.created = book.properties.modified = datetime(2026, 12, 14)
    sheet = book.active
    sheet.title = ['Grille', 'Devis', 'Échéances'][kind]
    sheet['A1'] = model['title']
    sheet['A1'].font = Font(bold=True, size=16)
    row = 7 if kind == 0 else 5
    sheet.freeze_panes = f'A{row + 1}'
    for i, column in enumerate(model['columns'], 1):
        cell = sheet.cell(row, i, column['name'])
        cell.font = Font(bold=True)
        sheet.column_dimensions[get_column_letter(i)].width = max(17, min(30, len(column['name']) + 4))
    sheet.column_dimensions['A'].width = 32
    if kind == 0:
        for cell, value in {'A3':'Taux horaire (€ HT)', 'B3':50, 'A4':'Marge par défaut', 'B4':0.2, 'A5':'TVA', 'B5':0.2}.items(): sheet[cell] = value
        sheet['B3'].number_format = EURO
        for cell in ('B4', 'B5'): sheet[cell].number_format = '0%'
        for cell in ('B3', 'B4', 'B5'): sheet[cell].fill = INPUT
        examples = [('Exemple : déplacement','forfait',0.5,0,None), ('Exemple : pose d’une prise','unité',1,12,None), ('Exemple : journée d’atelier','jour',7,40,0.3)]
        for r in range(8, 58):
            for col in range(1, 6): sheet.cell(r, col).fill = INPUT
            sheet[f'F{r}'] = f'=IF(A{r}="","",ROUND((C{r}*$B$3+D{r})*(1+IF(E{r}="",$B$4,E{r})),2))'
            sheet[f'G{r}'] = f'=IF(A{r}="","",ROUND(F{r}*$B$5,2))'
            sheet[f'H{r}'] = f'=IF(A{r}="","",F{r}+G{r})'
            for col in 'DFGH': sheet[f'{col}{r}'].number_format = EURO
            sheet[f'E{r}'].number_format = '0%'
    elif kind == 1:
        sheet['A3'], sheet['B3'] = 'Relancer après (jours)', 7
        examples = [('D-001',datetime(2026,11,20),'Exemple : Boulangerie','Vitrine',1200,'Accepté'),('D-002',datetime(2026,12,1),'Exemple : Garage','Atelier',850,'Envoyé'),('D-003',datetime(2026,12,8),'Exemple : Cabinet','Bureau',400,'Refusé')]
        for r in range(6, 106):
            for col in range(1, 7): sheet.cell(r, col).fill = INPUT
            sheet[f'G{r}'] = f'=IF(B{r}="","",B{r}+$B$3)'
            sheet[f'H{r}'] = f'=IF(AND(F{r}="Envoyé",B{r}<>"",TODAY()>=G{r}),"Oui","")'
            for col in 'BG': sheet[f'{col}{r}'].number_format = DATE
            sheet[f'E{r}'].number_format = EURO
        validation(sheet, 'F6:F105', ['Envoyé','Accepté','Refusé'])
        conditional(sheet, 'H6:H105', 'Oui', WARM)
        summaries = [('Devis','=COUNTA(A6:A105)'),('Acceptés','=COUNTIF(F6:F105,"Accepté")'),('Taux d’acceptation','=IF(COUNTA(A6:A105)=0,"",COUNTIF(F6:F105,"Accepté")/COUNTA(A6:A105))'),('Montant accepté (€ HT)','=SUMIF(F6:F105,"Accepté",E6:E105)'),('À relancer','=COUNTIF(H6:H105,"Oui")')]
        for r, (label, formula) in enumerate(summaries, 5): sheet[f'J{r}'], sheet[f'K{r}'] = label, formula
        sheet.column_dimensions['J'].width = 27
        sheet.column_dimensions['K'].width = 20
        sheet['K7'].number_format = '0%'
        sheet['K8'].number_format = EURO
        sheet['B3'].fill = INPUT
    else:
        sheet['A3'], sheet['B3'] = 'Prévenir (jours avant)', 7
        sheet['B3'].fill = INPUT
        examples = [('Exemple : déclaration de TVA','TVA',datetime(2027,1,24),'Marc',None),('Exemple : assurance du local','Assurance',datetime(2027,3,1),'Vous',None),('Exemple : contrôle de l’extincteur','Contrôle',datetime(2027,6,15),'Vous',None)]
        for r in range(6, 106):
            for col in range(1, 6): sheet.cell(r, col).fill = INPUT
            sheet[f'F{r}'] = f'=IF(C{r}="","",C{r}-TODAY())'
            sheet[f'G{r}'] = f'=IF(C{r}="","",IF(E{r}="Oui","Fait",IF(F{r}<0,"Passée",IF(F{r}<=$B$3,"Bientôt","À venir"))))'
            sheet[f'C{r}'].number_format = DATE
            sheet[f'F{r}'].number_format = '0'
        validation(sheet, 'B6:B105', ['TVA','Charges','Assurance','Contrat','Contrôle','Autre'])
        validation(sheet, 'E6:E105', ['Oui'])
        conditional(sheet, 'G6:G105', 'Bientôt', WARM)
        conditional(sheet, 'G6:G105', 'Passée', RED)
    for r, example in enumerate(examples, row + 1):
        for col, value in enumerate(example, 1): sheet.cell(r, col).value = value
    # ZIP member timestamps must also be fixed for byte-identical regeneration.
    buffer = BytesIO()
    book.save(buffer)
    with ZipFile(buffer) as source, ZipFile(OUT / model['file'], 'w', compression=ZIP_DEFLATED) as dest:
        for item in source.infolist():
            item.date_time = (2026, 12, 14, 0, 0, 0)
            data = source.read(item.filename)
            if item.filename == 'docProps/core.xml':
                data = re.sub(rb'(<dcterms:modified[^>]*>).*?(</dcterms:modified>)', rb'\g<1>2026-12-14T00:00:00Z\g<2>', data)
            dest.writestr(item, data)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for i, model in enumerate(MODELS): generate(model, i)
