import xml.etree.ElementTree as E
cases={'clean':((1,0,0,0),(1,0,0,0)), 'multiplicity':((1,0,0,0),(3,0,2,0)), 'empty':((0,0,0,0),(1,0,1,0)), 'mixed':((3,1,0,1),(5,1,2,1))}
for key,expect in cases.items():
 for i,v in enumerate(('base','head')):
  root=E.parse(f'{v}-{key}.xml').getroot()
  counts=tuple(int(root.get(q)) for q in ('tests','failures','errors','skipped'))
  print(v,key,counts)
  assert counts==expect[i]
  assert len(root.findall('.//testcase'))==counts[0]
  assert len(root.findall('.//error'))==counts[2]
  assert len(root.findall('.//failure'))==counts[1]
  if v=='head' and counts[2]:
   errors=root.findall("./testsuite[@name='Global errors']/testcase/error")
   assert len(errors)==counts[2]
   assert errors[0].get('message')=='teardown <service> & "quoted"'
   if counts[2]==2: assert errors[1].get('message')=='raw rejection value'
   assert '<service> & "quoted"' in errors[0].text
print('8/8 matrix observations match expected results.')
