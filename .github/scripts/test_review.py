import io, zipfile, unittest
from review import message, read_zip

class TestReview(unittest.TestCase):
    def test_urls(self):
        original={'style.css':b'a','index.html':b'/style.css','old/index.html':b'old'}
        new={'style.css':b'b','index.html':b'/style.css','new/index.html':b'new'}
        text=message(original,new,4,'head','base','https://review.invalid',1)
        self.assertIn('Shared asset',text)
        self.assertIn('Added | — | [After](https://review.invalid/new/)',text)
        self.assertIn('Removed | [Before](https://opennut.org/old/) | —',text)
        self.assertIn('https://review.invalid/style.css',text)

    def test_static_only(self):
        for name in ['../file.html','.github/workflows/write.yml','../vercel.json','name|bad.html','server.mjs']:
            data=io.BytesIO()
            with zipfile.ZipFile(data,'w') as z:
                z.writestr('index.html','OK')
                z.writestr(name,'invalid')
            with self.assertRaises(ValueError):
                read_zip(data.getvalue())

if __name__=='__main__':
    unittest.main()
