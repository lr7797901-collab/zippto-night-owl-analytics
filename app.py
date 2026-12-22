"""Streamlit entry point. All filtering runs in the embedded dashboard."""
import streamlit as st
from bundle import bundle
st.set_page_config(page_title='Zippto | Night Owl',layout='wide')
st.markdown('<style>.block-container{padding:2.6rem 0 0;max-width:none}iframe{border:0}</style>',unsafe_allow_html=True)
st.iframe(bundle(), height=980, alt="Zippto Night Owl dashboard")
