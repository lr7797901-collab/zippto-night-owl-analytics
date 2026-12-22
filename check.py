from streamlit.testing.v1 import AppTest
a=AppTest.from_file('analysis_app.py',default_timeout=25).run()
assert not a.exception
def page(name):
    a.radio[0].set_value(name).run()
    assert not a.exception
page('Simulator')
assert a.metric[1].value=='₹0'
a.radio[1].set_value('Everyone pays ₹25').run()
print(a.metric[0].value)
assert a.metric[0].value=='₹75,430'
a.slider[0].set_value(3).run()
assert a.metric[0].value=='₹204,230'
page('Operations')
assert a.metric[0].value=='173,726'
a.multiselect[1].select('00–04').run()
assert a.metric[0].value=='29,343'
a.multiselect[0].select('Bengaluru').run()
assert a.metric[0].value=='10,070'
a.multiselect[2].select(8).run()
assert a.metric[0].value=='1,223'
a.multiselect[3].select('control').run()
assert not a.exception and a.metric[0].value!='1,223'
for widget in a.multiselect:widget.set_value([])
a.run()
for name in ['Fee experiment','Demand outlook','Ask the data']:page(name)
a.chat_input[0].set_value('Night margin by city').run()
assert not a.exception
print('Passed')
a.chat_input[0].set_value('Which city has the lowest night margin?').run()
assert a.session_state['history'][-1][1].iloc[0,0]=='Hyderabad'
print('City ranking passed')
