; Keywords
[
  "pub" "fn" "let" "var" "struct" "enum" "if" "else" "match"
  "for" "in" "while" "return" "break" "continue" "extern" "import"
  "and" "or" "not"
] @keyword

; Capability types
[
  "SysCaps" "OutCap" "ErrCap" "InCap" "FsReadCap" "FsCap"
  "NetCap" "EnvCap" "ClockCap" "FfiCap" "GpuCap" "SpawnCap"
] @type.builtin

; Primitive types
["Int" "Float" "Bool" "Str" "Void" "Vec2" "Vec4"] @type.builtin

; Declarations
(function_decl name: (identifier) @function)
(struct_decl name: (identifier) @type)
(enum_decl name: (identifier) @type)
(param (identifier) @variable.parameter)
(field_decl (identifier) @property)

; Literals & comments
(comment) @comment
(string_literal) @string
(number_literal) @number
(boolean_literal) @constant.builtin
