# andasy.hcl app configuration file generated for umuhinzihub-fe on Wednesday, 19-Nov-25 15:54:31 SAST
#
# See https://github.com/quarksgroup/andasy-cli for information about how to use this file.

app_name = "umuhinzihub-fe"

app {

  env = {}

  port = 5000

  compute {
    cpu      = 1
    memory   = 256
    cpu_kind = "shared"
  }

  process {
    name = "umuhinzihub-fe"
  }

}
