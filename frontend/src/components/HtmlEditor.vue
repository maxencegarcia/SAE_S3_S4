<script setup>
// tinymce doit rester en premier
import 'tinymce/tinymce'
import 'tinymce/models/dom'
import 'tinymce/themes/silver'
import 'tinymce/icons/default'
import 'tinymce/skins/ui/oxide/skin.js'
import 'tinymce/skins/ui/oxide/content.js'
import 'tinymce/skins/content/default/content.js'
import 'tinymce/plugins/lists'
import 'tinymce/plugins/link'
import 'tinymce/plugins/image'
import Editor from '@tinymce/tinymce-vue'

const content = defineModel({ type: String, default: '' })

const options = {
  height: 400,
  menubar: false,
  branding: false,
  promotion: false,
  convert_urls: false,
  plugins: 'lists link image',
  toolbar: 'undo redo | blocks | bold italic | alignleft aligncenter alignright | bullist numlist | link image'
}
</script>

<template>
  <Editor v-model="content" license-key="gpl" :init="options" />
</template>